        -- Debug Database - Check current state and diagnose issues
        -- Run this in Supabase SQL Editor to see what's happening

        -- 1. Check if tables exist and their structure
        SELECT 'Tables Status:' as check_type;
        SELECT 
            table_name,
            table_type
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name IN ('polls', 'poll_options', 'user_votes');

        -- 2. Check current data
        SELECT 'Current Polls:' as check_type;
        SELECT * FROM polls;

        SELECT 'Current Poll Options with Vote Counts:' as check_type;
        SELECT 
            po.id,
            po.label,
            po.votes_count,
            po.created_at
        FROM poll_options po
        JOIN polls p ON p.id = po.poll_id
        WHERE p.title = 'Where is the Imposter?'
        ORDER BY po.label;

        -- 3. Check user votes
        SELECT 'Current User Votes:' as check_type;
        SELECT 
            uv.id,
            uv.user_id,
            po.label as voted_option,
            uv.created_at
        FROM user_votes uv
        JOIN poll_options po ON po.id = uv.option_id
        ORDER BY uv.created_at DESC;

        -- 4. Check if triggers exist
        SELECT 'Database Triggers:' as check_type;
        SELECT 
            trigger_name,
            event_manipulation,
            action_statement
        FROM information_schema.triggers 
        WHERE trigger_schema = 'public' 
        AND event_object_table = 'user_votes';

        -- 5. Check if functions exist
        SELECT 'Database Functions:' as check_type;
        SELECT 
            routine_name,
            routine_type
        FROM information_schema.routines 
        WHERE routine_schema = 'public' 
        AND routine_name IN ('increment_option_votes', 'decrement_option_votes', 'handle_vote_switch');

        -- 6. Check RLS policies
        SELECT 'RLS Policies:' as check_type;
        SELECT 
            tablename,
            policyname,
            permissive,
            cmd
        FROM pg_policies 
        WHERE schemaname = 'public' 
        AND tablename IN ('polls', 'poll_options', 'user_votes');

        -- 7. Check if realtime is enabled
        SELECT 'Realtime Status:' as check_type;
        SELECT 
            schemaname,
            tablename
        FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime';