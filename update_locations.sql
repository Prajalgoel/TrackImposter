-- Update locations and reset everything
-- Run this in Supabase SQL Editor

-- 1. Clear existing data
DELETE FROM user_votes;
DELETE FROM poll_options;
DELETE FROM polls;

-- 2. Create the new poll
INSERT INTO polls (title) VALUES ('Where is the Imposter?');

-- 3. Add new locations
DO $$
DECLARE
    poll_id UUID;
BEGIN
    -- Get the poll ID
    SELECT id INTO poll_id FROM polls WHERE title = 'Where is the Imposter?';
    
    -- Insert new location options
    INSERT INTO poll_options (poll_id, label, votes_count) VALUES
        (poll_id, 'Library', 0),
        (poll_id, 'Student Center(SC)', 0),
        (poll_id, 'Sports Ground', 0),
        (poll_id, 'Moksha Ground', 0),
        (poll_id, 'Admin', 0),
        (poll_id, 'Amul Ground', 0),
        (poll_id, 'Nescafe', 0),
        (poll_id, 'SAC', 0);
END $$;

-- 4. Verify new locations
SELECT label, votes_count FROM poll_options ORDER BY label;