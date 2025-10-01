    -- Track Imposter - Fresh Database Setup
-- Copy and paste this entire block into your Supabase SQL Editor

-- 0. COMPLETE CLEANUP - Delete everything and start fresh
-- =======================================================

-- Remove table from realtime publication first
DO $$
BEGIN
    BEGIN
        ALTER PUBLICATION supabase_realtime DROP TABLE poll_options;
    EXCEPTION 
        WHEN OTHERS THEN
            -- Ignore any errors (table might not be in publication)
            NULL;
    END;
END $$;

-- Drop all policies first
DROP POLICY IF EXISTS "Allow public read access to polls" ON polls;
DROP POLICY IF EXISTS "Allow public read access to poll_options" ON poll_options;
DROP POLICY IF EXISTS "Deny client updates to poll_options" ON poll_options;
DROP POLICY IF EXISTS "Allow users to vote for themselves" ON user_votes;
DROP POLICY IF EXISTS "Allow users to view own votes" ON user_votes;
DROP POLICY IF EXISTS "Deny updates to user_votes" ON user_votes;
DROP POLICY IF EXISTS "Deny deletes to user_votes" ON user_votes;

-- Drop all triggers
DROP TRIGGER IF EXISTS trigger_increment_votes ON user_votes;
DROP TRIGGER IF EXISTS trigger_decrement_votes ON user_votes;
DROP TRIGGER IF EXISTS trigger_handle_vote_switch ON user_votes;

-- Drop all functions
DROP FUNCTION IF EXISTS increment_option_votes();
DROP FUNCTION IF EXISTS decrement_option_votes();
DROP FUNCTION IF EXISTS handle_vote_switch();

-- Drop all tables (in correct order due to foreign key constraints)
DROP TABLE IF EXISTS user_votes CASCADE;
DROP TABLE IF EXISTS poll_options CASCADE;
DROP TABLE IF EXISTS polls CASCADE;

    -- 1. Create tables
    -- =================

    -- Polls table: stores poll questions/titles
    CREATE TABLE IF NOT EXISTS polls (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        title TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
    );

    -- Poll options table: stores the choices for each poll with vote counts
    CREATE TABLE IF NOT EXISTS poll_options (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        poll_id UUID REFERENCES polls(id) ON DELETE CASCADE,
        label TEXT NOT NULL,
        votes_count INTEGER DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW()
    );

    -- User votes table: tracks which user voted for which option (prevents duplicate votes)
    CREATE TABLE IF NOT EXISTS user_votes (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        poll_id UUID REFERENCES polls(id) ON DELETE CASCADE,
        option_id UUID REFERENCES poll_options(id) ON DELETE CASCADE,
        user_id TEXT NOT NULL, -- Using TEXT to support guest IDs from AsyncStorage
        created_at TIMESTAMPTZ DEFAULT NOW(),
        -- Unique constraint: one vote per user per poll
        UNIQUE(poll_id, user_id)
    );

    -- 2. Create trigger functions for automatic vote counting
    -- ======================================================

    -- Function to increment votes_count when a new vote is inserted
    CREATE OR REPLACE FUNCTION increment_option_votes()
    RETURNS TRIGGER AS $$
    BEGIN
        -- Increment the votes_count for the voted option
        UPDATE poll_options 
        SET votes_count = votes_count + 1 
        WHERE id = NEW.option_id;
        
        RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;

    -- Function to decrement votes_count when a vote is deleted (for cleanup)
    CREATE OR REPLACE FUNCTION decrement_option_votes()
    RETURNS TRIGGER AS $$
    BEGIN
        -- Decrement the votes_count for the option that lost a vote
        UPDATE poll_options 
        SET votes_count = votes_count - 1 
        WHERE id = OLD.option_id;
        
        RETURN OLD;
    END;
    $$ LANGUAGE plpgsql;

    -- Function to handle vote switching (when a vote is updated)
    CREATE OR REPLACE FUNCTION handle_vote_switch()
    RETURNS TRIGGER AS $$
    BEGIN
        -- If the option_id changed (user switched their vote)
        IF OLD.option_id != NEW.option_id THEN
            -- Decrement the old option
            UPDATE poll_options 
            SET votes_count = votes_count - 1 
            WHERE id = OLD.option_id;
            
            -- Increment the new option
            UPDATE poll_options 
            SET votes_count = votes_count + 1 
            WHERE id = NEW.option_id;
        END IF;
        
        RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;

-- 3. Create triggers (drop existing ones first)
-- ==============================================

-- Drop existing triggers if they exist
DROP TRIGGER IF EXISTS trigger_increment_votes ON user_votes;
DROP TRIGGER IF EXISTS trigger_decrement_votes ON user_votes;
DROP TRIGGER IF EXISTS trigger_handle_vote_switch ON user_votes;

-- Trigger to auto-increment vote count on new votes
CREATE TRIGGER trigger_increment_votes
    AFTER INSERT ON user_votes
    FOR EACH ROW
    EXECUTE FUNCTION increment_option_votes();

-- Trigger to auto-decrement vote count on vote deletion
CREATE TRIGGER trigger_decrement_votes
    AFTER DELETE ON user_votes
    FOR EACH ROW
    EXECUTE FUNCTION decrement_option_votes();

-- Trigger to handle vote switching (when option_id changes)
CREATE TRIGGER trigger_handle_vote_switch
    AFTER UPDATE ON user_votes
    FOR EACH ROW
    EXECUTE FUNCTION handle_vote_switch();    -- 4. Enable Row Level Security (RLS)
    -- ==================================

    ALTER TABLE polls ENABLE ROW LEVEL SECURITY;
    ALTER TABLE poll_options ENABLE ROW LEVEL SECURITY;
    ALTER TABLE user_votes ENABLE ROW LEVEL SECURITY;

    -- 5. Create RLS Policies (drop existing ones first)
    -- =================================================

    -- Drop existing policies if they exist
    DROP POLICY IF EXISTS "Allow public read access to polls" ON polls;
    DROP POLICY IF EXISTS "Allow public read access to poll_options" ON poll_options;
    DROP POLICY IF EXISTS "Deny client updates to poll_options" ON poll_options;
    DROP POLICY IF EXISTS "Allow users to vote for themselves" ON user_votes;
    DROP POLICY IF EXISTS "Allow users to view own votes" ON user_votes;
    DROP POLICY IF EXISTS "Deny updates to user_votes" ON user_votes;
    DROP POLICY IF EXISTS "Allow users to update own votes" ON user_votes;
    DROP POLICY IF EXISTS "Deny deletes to user_votes" ON user_votes;

    -- Polls: Allow everyone to view polls
    CREATE POLICY "Allow public read access to polls" ON polls
        FOR SELECT USING (true);

    -- Poll Options: Allow everyone to view options and their vote counts
    CREATE POLICY "Allow public read access to poll_options" ON poll_options
        FOR SELECT USING (true);

    -- Poll Options: Prevent client-side updates to votes_count (only triggers can update)
    CREATE POLICY "Deny client updates to poll_options" ON poll_options
        FOR UPDATE USING (false);

    -- User Votes: Allow users to insert votes only for themselves
    CREATE POLICY "Allow users to vote for themselves" ON user_votes
        FOR INSERT WITH CHECK (
            -- Only allow authenticated users to vote with their own user ID
            auth.uid()::text = user_id
        );

    -- User Votes: Allow users to view only their own votes
    CREATE POLICY "Allow users to view own votes" ON user_votes
        FOR SELECT USING (
            -- Only allow users to view their own votes
            auth.uid()::text = user_id
        );

    -- User Votes: Allow users to update their own votes (for vote switching)
    CREATE POLICY "Allow users to update own votes" ON user_votes
        FOR UPDATE USING (
            -- Only allow users to update their own votes
            auth.uid()::text = user_id
        ) WITH CHECK (
            -- Ensure they can only update to their own user_id (prevent impersonation)
            auth.uid()::text = user_id
        );

    -- User Votes: Prevent client-side deletes (votes can be updated but not deleted)
    CREATE POLICY "Deny deletes to user_votes" ON user_votes
        FOR DELETE USING (false);

    -- 6. Insert seed data
    -- ===================

    -- Create single imposter poll
    INSERT INTO polls (title) VALUES 
        ('Where is the Imposter?')
    ON CONFLICT DO NOTHING;

    -- Get poll ID and insert location options (only if they don't exist)
    DO $$
    DECLARE
        imposter_poll_id UUID;
    BEGIN
        -- Get poll ID
        SELECT id INTO imposter_poll_id FROM polls WHERE title = 'Where is the Imposter?';
        
        -- Only insert options if they don't exist (preserve existing vote counts)
        IF NOT EXISTS (SELECT 1 FROM poll_options WHERE poll_id = imposter_poll_id) THEN
            INSERT INTO poll_options (poll_id, label, votes_count) VALUES
                (imposter_poll_id, 'Library', 0),
                (imposter_poll_id, 'Ground', 0),
                (imposter_poll_id, 'Classroom', 0),
                (imposter_poll_id, 'Cafeteria', 0),
                (imposter_poll_id, 'Lab', 0),
                (imposter_poll_id, 'Parking', 0);
        END IF;
    END $$;

    -- 7. Enable Realtime for live updates
    -- ====================================

    -- Enable Realtime on poll_options table so vote count changes are broadcast
    -- Use DO block to handle if already exists
    DO $$
    BEGIN
        -- Try to add table to publication, ignore if already exists
        BEGIN
            ALTER PUBLICATION supabase_realtime ADD TABLE poll_options;
        EXCEPTION 
            WHEN duplicate_object THEN
                -- Table already in publication, that's fine
                NULL;
        END;
    END $$;

    -- Verify setup
    SELECT 'Setup complete! You can now use the Campus Polls app.' as status;

    -- Note: The unique constraint on (poll_id, user_id) in user_votes table
    -- will automatically prevent duplicate votes and return a 23505 error
    -- that the client can handle to show "You already voted" message.