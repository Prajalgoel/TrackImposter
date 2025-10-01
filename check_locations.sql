-- Check if all 8 locations exist and fix any missing ones
-- Run this in Supabase SQL Editor

-- 1. Check current locations
SELECT 'Current locations in database:' as info;
SELECT label, votes_count FROM poll_options ORDER BY label;

-- 2. Count total locations
SELECT 'Total locations count:' as info, COUNT(*) as total FROM poll_options;

-- 3. Add missing SAC if it doesn't exist
DO $$
DECLARE
    poll_id UUID;
    sac_count INTEGER;
BEGIN
    -- Get the poll ID
    SELECT id INTO poll_id FROM polls WHERE title = 'Where is the Imposter?';
    
    -- Check if SAC exists
    SELECT COUNT(*) INTO sac_count FROM poll_options WHERE label = 'SAC';
    
    -- Add SAC if missing
    IF sac_count = 0 THEN
        INSERT INTO poll_options (poll_id, label, votes_count) VALUES (poll_id, 'SAC', 0);
        RAISE NOTICE 'Added missing SAC location';
    END IF;
END $$;

-- 4. Verify all 8 locations exist
SELECT 'Final locations list:' as info;
SELECT label, votes_count FROM poll_options ORDER BY votes_count DESC, label;