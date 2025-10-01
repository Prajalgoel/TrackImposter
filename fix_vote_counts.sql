-- Fix vote counts manually and test triggers
-- Run this in Supabase SQL Editor

-- 1. First, let's see what votes exist and update counts manually
SELECT 'Current votes per option:' as info;
SELECT 
    po.label,
    po.votes_count as current_count,
    COUNT(uv.id) as actual_votes
FROM poll_options po
LEFT JOIN user_votes uv ON uv.option_id = po.id
GROUP BY po.id, po.label, po.votes_count
ORDER BY po.label;

-- 2. Update vote counts to match actual votes
UPDATE poll_options 
SET votes_count = (
    SELECT COUNT(*) 
    FROM user_votes 
    WHERE option_id = poll_options.id
);

-- 3. Check updated counts
SELECT 'Updated vote counts:' as info;
SELECT label, votes_count FROM poll_options ORDER BY label;

-- 4. Test if triggers work by inserting a test vote (will fail if user already voted)
-- First check what options exist
SELECT 'Available options for testing:' as info;
SELECT id, label FROM poll_options ORDER BY label;

-- Note: To test trigger, you would run:
-- INSERT INTO user_votes (poll_id, option_id, user_id) 
-- VALUES (
--   (SELECT id FROM polls WHERE title = 'Where is the Imposter?'), 
--   (SELECT id FROM poll_options WHERE label = 'Library'), 
--   'test-user-' || extract(epoch from now())
-- );