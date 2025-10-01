-- Complete trigger fix - run this in Supabase SQL Editor
-- This will ensure votes persist in the database

-- 1. Check if our trigger functions exist
SELECT routine_name, routine_type 
FROM information_schema.routines 
WHERE routine_schema = 'public' 
AND routine_name IN ('increment_option_votes', 'decrement_option_votes', 'handle_vote_switch');

-- 2. Recreate all trigger functions with proper permissions
DROP FUNCTION IF EXISTS increment_option_votes() CASCADE;
DROP FUNCTION IF EXISTS decrement_option_votes() CASCADE;
DROP FUNCTION IF EXISTS handle_vote_switch() CASCADE;

-- 3. Create trigger functions with SECURITY DEFINER
CREATE OR REPLACE FUNCTION increment_option_votes()
RETURNS TRIGGER 
SECURITY DEFINER
LANGUAGE plpgsql AS $$
BEGIN
    UPDATE poll_options 
    SET votes_count = votes_count + 1 
    WHERE id = NEW.option_id;
    
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION decrement_option_votes()
RETURNS TRIGGER 
SECURITY DEFINER
LANGUAGE plpgsql AS $$
BEGIN
    UPDATE poll_options 
    SET votes_count = GREATEST(votes_count - 1, 0)
    WHERE id = OLD.option_id;
    
    RETURN OLD;
END;
$$;

CREATE OR REPLACE FUNCTION handle_vote_switch()
RETURNS TRIGGER 
SECURITY DEFINER
LANGUAGE plpgsql AS $$
BEGIN
    IF OLD.option_id != NEW.option_id THEN
        -- Decrement old option
        UPDATE poll_options 
        SET votes_count = GREATEST(votes_count - 1, 0)
        WHERE id = OLD.option_id;
        
        -- Increment new option
        UPDATE poll_options 
        SET votes_count = votes_count + 1 
        WHERE id = NEW.option_id;
    END IF;
    
    RETURN NEW;
END;
$$;

-- 4. Drop and recreate all triggers
DROP TRIGGER IF EXISTS trigger_increment_votes ON user_votes;
DROP TRIGGER IF EXISTS trigger_decrement_votes ON user_votes;
DROP TRIGGER IF EXISTS trigger_handle_vote_switch ON user_votes;

CREATE TRIGGER trigger_increment_votes
    AFTER INSERT ON user_votes
    FOR EACH ROW
    EXECUTE FUNCTION increment_option_votes();

CREATE TRIGGER trigger_decrement_votes
    AFTER DELETE ON user_votes
    FOR EACH ROW
    EXECUTE FUNCTION decrement_option_votes();

CREATE TRIGGER trigger_handle_vote_switch
    AFTER UPDATE ON user_votes
    FOR EACH ROW
    EXECUTE FUNCTION handle_vote_switch();

-- 5. Test by checking current state and fixing counts
UPDATE poll_options 
SET votes_count = (
    SELECT COUNT(*) 
    FROM user_votes 
    WHERE option_id = poll_options.id
);

-- 6. Verify everything is working
SELECT 'Trigger functions created:' as status;
SELECT routine_name FROM information_schema.routines 
WHERE routine_schema = 'public' 
AND routine_name IN ('increment_option_votes', 'decrement_option_votes', 'handle_vote_switch');

SELECT 'Current vote counts:' as status;
SELECT label, votes_count FROM poll_options ORDER BY votes_count DESC, label;