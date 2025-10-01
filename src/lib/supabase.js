import { createClient } from '@supabase/supabase-js'

// ⚠️ REPLACE THESE WITH YOUR ACTUAL SUPABASE CREDENTIALS ⚠️
// Get these from: Supabase Dashboard > Settings > API
const SUPABASE_URL = 'https://ebcicghosujvjrnjxxao.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImViY2ljZ2hvc3Vqdmpybmp4eGFvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkzMjQxODEsImV4cCI6MjA3NDkwMDE4MX0.lLr7ijS9kzYju8dysrYgI6oTj9mgJkjUfljD2H2xxvo'

// Alternative: Use environment variables (recommended)
// Create a .env file in your project root with:
// EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
// EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
//
// Then uncomment these lines and comment out the hardcoded values above:
// const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL
// const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY

// Validate credentials
if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error(
    'Missing Supabase credentials. Please check your SUPABASE_URL and SUPABASE_ANON_KEY in src/lib/supabase.js'
  )
}

if (SUPABASE_URL === 'https://your-project-id.supabase.co') {
  throw new Error(
    'Please replace the placeholder SUPABASE_URL with your actual Supabase project URL in src/lib/supabase.js'
  )
}

if (SUPABASE_ANON_KEY === 'your-anon-public-key-here') {
  throw new Error(
    'Please replace the placeholder SUPABASE_ANON_KEY with your actual Supabase anon key in src/lib/supabase.js'
  )
}

// Create and configure the Supabase client
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    // Enable persistent sessions - keeps you logged in
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    // Set storage key for session persistence
    storageKey: 'supabase.auth.token',
    // Longer session timeout
    flowType: 'pkce'
  },
  // Enable realtime
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
})

// Helper function to check connection
export const testConnection = async () => {
  try {
      const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('Supabase connection test failed:', error.message)
      return false
    }
    console.log('✅ Supabase connection successful')
    return true
  } catch (err) {
    console.error('❌ Supabase connection failed:', err.message)
    return false
  }
}

// Export default
export default supabase