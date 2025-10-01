-- Enable real-time for both tables - run this in Supabase SQL Editor
-- This ensures vote counts update in real-time

-- 1. Check current real-time setup
SELECT 'Current realtime tables:' as info;
SELECT schemaname, tablename 
FROM pg_publication_tables 
WHERE pubname = 'supabase_realtime';

-- 2. Enable realtime for both tables
DO $$
BEGIN
    -- Add poll_options to realtime (if not already)
    BEGIN
        ALTER PUBLICATION supabase_realtime ADD TABLE poll_options;
    EXCEPTION 
        WHEN duplicate_object THEN
            NULL; -- Already added, that's fine
    END;

    -- Add user_votes to realtime (for vote change detection)
    BEGIN
        ALTER PUBLICATION supabase_realtime ADD TABLE user_votes;
    EXCEPTION 
        WHEN duplicate_object THEN
            NULL; -- Already added, that's fine
    END;
END $$;

-- 3. Verify both tables are now in realtime
SELECT 'Updated realtime tables:' as info;
SELECT schemaname, tablename 
FROM pg_publication_tables 
WHERE pubname = 'supabase_realtime'
AND tablename IN ('poll_options', 'user_votes');

-- 4. Test current vote counts
SELECT 'Current vote counts:' as info;
SELECT label, votes_count 
FROM poll_options 
ORDER BY votes_count DESC, label;