-- Temporary fix: Disable RLS for debugging
-- Run this in Supabase SQL Editor to test if RLS is the issue

-- Temporarily disable RLS on all tables for testing
ALTER TABLE polls DISABLE ROW LEVEL SECURITY;
ALTER TABLE poll_options DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_votes DISABLE ROW LEVEL SECURITY;

-- Check current vote counts
SELECT 
    po.label,
    po.votes_count
FROM poll_options po
JOIN polls p ON p.id = po.poll_id
WHERE p.title = 'Where is the Imposter?'
ORDER BY po.label;

-- Note: After testing, you should re-enable RLS with:
-- ALTER TABLE polls ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE poll_options ENABLE ROW LEVEL SECURITY; 
-- ALTER TABLE user_votes ENABLE ROW LEVEL SECURITY;