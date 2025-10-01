import AsyncStorage from '@react-native-async-storage/async-storage'

const GUEST_USER_KEY = 'campus_polls_guest_user_id'

/**
 * 🚨 DEMO AUTHENTICATION ONLY 🚨
 * 
 * This is a simple demo authentication system that generates and persists
 * a guest user ID in AsyncStorage. This is NOT secure for production use
 * as the guest ID can be easily manipulated by users.
 * 
 * For production apps:
 * 1. Use Supabase Auth with email/OAuth/phone authentication
 * 2. Replace guest IDs with authenticated user IDs (auth.uid())
 * 3. Implement proper session management and token refresh
 * 4. Add rate limiting and abuse prevention
 */

/**
 * Generate a simple UUID v4
 * @returns {string} UUID string
 */
const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

/**
 * Get or create a guest user ID for demo purposes
 * This ID persists across app sessions in AsyncStorage
 * 
 * @returns {Promise<string>} The guest user ID
 */
export const getGuestUserId = async () => {
  try {
    // Try to get existing guest ID from storage
    let guestUserId = await AsyncStorage.getItem(GUEST_USER_KEY)
    
    if (!guestUserId) {
      // Generate new guest ID if none exists
      guestUserId = `guest_${generateUUID()}`
      await AsyncStorage.setItem(GUEST_USER_KEY, guestUserId)
      console.log('📱 Generated new guest user ID:', guestUserId)
    } else {
      console.log('📱 Using existing guest user ID:', guestUserId)
    }
    
    return guestUserId
  } catch (error) {
    console.error('❌ Error managing guest user ID:', error)
    // Fallback: return a temporary ID
    return `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }
}

/**
 * Clear the guest user ID (useful for testing or logout)
 * @returns {Promise<void>}
 */
export const clearGuestUserId = async () => {
  try {
    await AsyncStorage.removeItem(GUEST_USER_KEY)
    console.log('🗑️ Cleared guest user ID')
  } catch (error) {
    console.error('❌ Error clearing guest user ID:', error)
  }
}

/**
 * Initialize guest user - call this when the app starts
 * @returns {Promise<string>} The guest user ID
 */
export const ensureGuestUser = async () => {
  console.log('🎭 Initializing guest authentication...')
  const guestId = await getGuestUserId()
  console.log('✅ Guest user ready:', guestId)
  return guestId
}

/**
 * Production authentication alternative (commented out for demo)
 * 
 * Uncomment and modify this for production use with real Supabase auth:
 */

/*
import { supabase } from './supabase'

export const signUp = async (email, password) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  })
  return { data, error }
}

export const signIn = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })
  return { data, error }
}

export const signOut = async () => {
  const { error } = await supabase.auth.signOut()
  return { error }
}

export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

// For production voting, use:
// const user = await getCurrentUser()
// const userId = user?.id || null
// if (!userId) throw new Error('User not authenticated')
*/