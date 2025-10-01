-- Step by step - run ONE query at a time
-- Copy each section separately and run one by one

-- STEP 1: Check current vote counts (run this first)
SELECT label, votes_count FROM poll_options ORDER BY label;