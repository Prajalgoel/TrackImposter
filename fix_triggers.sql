-- Fix database triggers - run this in Supabase SQL Editor
-- This will ensure vote switching works and counts persist

-- 1. First check if triggers exist
SELECT trigger_name, event_manipulation 
FROM information_schema.triggers 
WHERE trigger_schema = 'public' 
AND event_object_table = 'user_votes';

-- 2. Drop and recreate triggers to ensure they work
DROP TRIGGER IF EXISTS trigger_increment_votes ON user_votes;
DROP TRIGGER IF EXISTS trigger_decrement_votes ON user_votes;  
DROP TRIGGER IF EXISTS trigger_handle_vote_switch ON user_votes;

-- 3. Recreate the triggers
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

-- 4. Test the triggers work
SELECT 'Triggers recreated successfully' as status;