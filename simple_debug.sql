-- Simple test - just check what's in the database
-- Copy this and run it in Supabase SQL Editor

-- Check if tables exist
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('polls', 'poll_options', 'user_votes');

-- Check poll data
SELECT * FROM polls;

-- Check poll options and their vote counts
SELECT label, votes_count FROM poll_options ORDER BY label;

-- Check if any user votes exist
SELECT COUNT(*) as total_votes FROM user_votes;

-- Check latest user votes
SELECT user_id, created_at FROM user_votes ORDER BY created_at DESC LIMIT 5;