-- Diagnose and fix the vote count mismatch
-- Run this in Supabase SQL Editor

-- 1. Check what's actually in user_votes table
SELECT 'Current user votes in database:' as info;
SELECT 
    uv.id,
    uv.user_id,
    po.label as current_vote,
    uv.created_at
FROM user_votes uv
JOIN poll_options po ON po.id = uv.option_id
ORDER BY uv.created_at DESC;

-- 2. Check current poll option counts vs actual votes
SELECT 'Vote count comparison:' as info;
SELECT 
    po.label,
    po.votes_count as displayed_count,
    COUNT(uv.id) as actual_votes,
    CASE 
        WHEN po.votes_count != COUNT(uv.id) THEN 'MISMATCH'
        ELSE 'OK'
    END as status
FROM poll_options po
LEFT JOIN user_votes uv ON uv.option_id = po.id
GROUP BY po.id, po.label, po.votes_count
ORDER BY po.label;

-- 3. Fix all vote counts to match actual data
UPDATE poll_options 
SET votes_count = (
    SELECT COUNT(*) 
    FROM user_votes 
    WHERE option_id = poll_options.id
);

-- 4. Verify the fix
SELECT 'After fix - all vote counts:' as info;
SELECT label, votes_count FROM poll_options ORDER BY label;