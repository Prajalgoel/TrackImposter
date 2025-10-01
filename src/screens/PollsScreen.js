import React, { useCallback, useEffect, useState } from 'react'
import { Alert, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAuth } from '../lib/AuthContext'
import { supabase } from '../lib/supabase'

export default function PollsScreen() {
  const { user, signOut } = useAuth()
  const [polls, setPolls] = useState([])
  const [selectedOptions, setSelectedOptions] = useState({}) // Track selected options by poll ID
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  // Location emojis for different places
  const getLocationEmoji = (label) => {
    const emojiMap = {
      'Library': '📚',
      'Student Center(SC)': '🏢',
      'Sports Ground': '⚽',
      'Moksha Ground': '�',
      'Admin': '�️',
      'Amul Ground': '�',
      'Nescafe': '☕',
      'SAC': '🎨'
    }
    return emojiMap[label] || '📍'
  }

  useEffect(() => {
    let cleanup = null
    
    const init = async () => {
      cleanup = await initializeScreen()
    }
    
    init()
    
    // Return cleanup function
    return () => {
      if (cleanup) {
        cleanup()
      }
    }
  }, [initializeScreen])

  const initializeScreen = useCallback(async () => {
    try {
      console.log('🔧 Initializing screen. User:', user?.id ? 'Authenticated' : 'Not authenticated')
      
      if (!user?.id) {
        throw new Error('User not authenticated')
      }
      
      // Load polls and existing votes
      await loadPolls()
      await loadUserVotes(user.id)
      
      // Subscribe to realtime updates and return cleanup function
      const cleanup = subscribeToVoteUpdates()
      
      console.log('✅ Screen initialization complete')
      
      // Store cleanup function for component unmount
      return cleanup
    } catch (error) {
      console.error('❌ Error initializing screen:', error)
      Alert.alert('Error', 'Failed to load polls')
    } finally {
      setLoading(false)
    }
  }, [user, subscribeToVoteUpdates])

  const loadPolls = async () => {
    try {
      console.log('🔄 Loading polls from database...')
      const { data, error } = await supabase
        .from('polls')
        .select(`
          id,
          title,
          created_at,
          poll_options (
            id,
            label,
            votes_count
          )
        `)
        .order('created_at', { ascending: true })

      if (error) throw error

      console.log('📊 Raw poll data from database:', JSON.stringify(data, null, 2))
      
      setPolls(data || [])
      console.log('✅ Loaded polls:', data?.length)
      
      // Log vote counts for debugging
      if (data?.[0]?.poll_options) {
        data[0].poll_options.forEach(option => {
          console.log(`🗳️ ${option.label}: ${option.votes_count} votes`)
        })
      }
    } catch (error) {
      console.error('❌ Error loading polls:', error)
      throw error
    }
  }

  const loadUserVotes = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('user_votes')
        .select('poll_id, option_id')
        .eq('user_id', userId)

      if (error) throw error

      // Build selectedOptions map
      const selected = {}
      data?.forEach(vote => {
        selected[vote.poll_id] = vote.option_id
      })
      setSelectedOptions(selected)
      console.log('✅ Loaded user votes:', Object.keys(selected).length)
    } catch (error) {
      console.error('Error loading user votes:', error)
      // Don't throw - this is not critical for app function
    }
  }

  const subscribeToVoteUpdates = useCallback(() => {
    console.log('📡 Subscribing to realtime vote updates...')
    
    // Simple real-time subscription - just listen to poll_options updates
    const channel = supabase
      .channel('poll_updates')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'poll_options'
        },
        (payload) => {
          console.log('📊 Realtime vote count update received:', payload.new)
          handleRealtimeUpdate(payload.new)
        }
      )
      .subscribe((status) => {
        console.log('📡 Realtime subscription status:', status)
        if (status === 'SUBSCRIBED') {
          console.log('✅ Successfully subscribed to real-time updates')
        } else if (status === 'CHANNEL_ERROR') {
          console.error('❌ Real-time subscription failed - will use manual refresh')
        }
      })

    // Store cleanup function for useEffect
    const cleanup = () => {
      console.log('🔌 Cleaning up realtime subscription')
      channel.unsubscribe()
    }
    
    return cleanup
  }, [])

  const handleRealtimeUpdate = (updatedOption) => {
    console.log('🔄 Updating vote count for:', updatedOption.label, 'to', updatedOption.votes_count)
    setPolls(currentPolls =>
      currentPolls.map(poll => ({
        ...poll,
        poll_options: poll.poll_options.map(option =>
          option.id === updatedOption.id
            ? { ...option, votes_count: updatedOption.votes_count }
            : option
        )
        // Note: Sorting happens in render, so real-time updates will auto-sort
      }))
    )
  }

  // Auto-refresh vote counts periodically as backup
  useEffect(() => {
    if (!user?.id) return

    const interval = setInterval(() => {
      console.log('🔄 Auto-refreshing vote counts...')
      loadPolls()
    }, 10000) // Refresh every 10 seconds

    return () => clearInterval(interval)
  }, [user?.id])

  const vote = async (pollId, optionId) => {
    console.log('🔐 Vote attempt - User object:', user)
    console.log('🆔 User ID:', user?.id, 'Type:', typeof user?.id)
    
    if (!user?.id) {
      Alert.alert('Error', 'User not authenticated')
      return
    }

    const previouslySelectedOptionId = selectedOptions[pollId]
    
    // Check if user is clicking the same option they already voted for
    if (previouslySelectedOptionId === optionId) {
      Alert.alert('Already Voted', 'You have already voted for this option')
      return
    }

    // Optimistic UI update
    setSelectedOptions(prev => ({ ...prev, [pollId]: optionId }))
    
    // Optimistically update vote counts
    setPolls(currentPolls =>
      currentPolls.map(poll =>
        poll.id === pollId
          ? {
              ...poll,
              poll_options: poll.poll_options.map(option => {
                if (option.id === optionId) {
                  // Increment new choice
                  return { ...option, votes_count: option.votes_count + 1 }
                } else if (option.id === previouslySelectedOptionId) {
                  // Decrement previous choice
                  return { ...option, votes_count: Math.max(0, option.votes_count - 1) }
                }
                return option
              })
            }
          : poll
      )
    )

    try {
      console.log('🗳️ Submitting vote:', { 
        pollId, 
        optionId, 
        userId: user.id,
        switchingFrom: previouslySelectedOptionId 
      })
      
      let voteResult
      if (previouslySelectedOptionId) {
        // User is switching their vote - use upsert (update if exists, insert if not)
        voteResult = await supabase
          .from('user_votes')
          .upsert({
            poll_id: pollId,
            option_id: optionId,
            user_id: user.id
          }, {
            onConflict: 'poll_id,user_id'
          })
      } else {
        // First time voting - simple insert
        voteResult = await supabase
          .from('user_votes')
          .insert({
            poll_id: pollId,
            option_id: optionId,
            user_id: user.id
          })
      }

      if (voteResult.error) {
        // Check for duplicate vote error (unique constraint violation)
        if (voteResult.error.code === '23505' || voteResult.error.message.includes('duplicate') || voteResult.error.message.includes('unique')) {
          console.log('⚠️ Duplicate vote detected')
          Alert.alert('Already Voted', 'You have already voted in this poll')
        } else {
          console.error('❌ Vote submission error:', voteResult.error)
          Alert.alert('Error', 'Failed to submit vote. Please try again.')
        }
        
        // Rollback optimistic updates
        rollbackOptimisticVote(pollId, optionId)
      } else {
        console.log('✅ Vote submitted successfully')
        // Refresh poll data to get updated vote counts
        setTimeout(() => {
          loadPolls()
        }, 500) // Small delay to let database triggers complete
      }
    } catch (error) {
      console.error('❌ Unexpected error during vote:', error)
      Alert.alert('Error', 'An unexpected error occurred')
      rollbackOptimisticVote(pollId, optionId)
    }
  }

  const rollbackOptimisticVote = (pollId, optionId) => {
    console.log('↩️ Rolling back optimistic vote for option:', optionId)
    
    const previouslySelectedOptionId = selectedOptions[pollId]
    
    // Restore previous selection
    setSelectedOptions(prev => {
      const updated = { ...prev }
      if (previouslySelectedOptionId) {
        updated[pollId] = previouslySelectedOptionId
      } else {
        delete updated[pollId]
      }
      return updated
    })
    
    // Rollback vote counts to original state
    setPolls(currentPolls =>
      currentPolls.map(poll =>
        poll.id === pollId
          ? {
              ...poll,
              poll_options: poll.poll_options.map(option => {
                if (option.id === optionId) {
                  // Rollback increment on new choice
                  return { ...option, votes_count: Math.max(0, option.votes_count - 1) }
                } else if (option.id === previouslySelectedOptionId) {
                  // Restore increment on previous choice
                  return { ...option, votes_count: option.votes_count + 1 }
                }
                return option
              })
            }
          : poll
      )
    )
  }

  const onRefresh = async () => {
    setRefreshing(true)
    try {
      await loadPolls()
      if (user?.id) {
        await loadUserVotes(user.id)
      }
    } catch (error) {
      console.error('Error refreshing:', error)
    } finally {
      setRefreshing(false)
    }
  }

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <View className="flex-1 justify-center items-center">
          <Text className="text-gray-600 text-lg">Loading polls...</Text>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">

      {/* Polls List */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {polls.length === 0 ? (
          <View className="flex-1 justify-center items-center py-12">
            <Text className="text-gray-500 text-lg">🔍 Loading locations...</Text>
            <Text className="text-gray-400 text-sm mt-2">Pull to refresh</Text>
          </View>
        ) : (
          <View className="px-4">
            {/* Header with user info */}
            <View className="py-8 mb-6">
              <View className="flex-row justify-between items-center mb-4">
                <View className="flex-1">
                  <Text className="text-sm text-gray-600">Investigator:</Text>
                  <Text className="text-base font-medium text-gray-900">{user?.email}</Text>
                </View>
                <TouchableOpacity
                  onPress={async () => {
                    const { error } = await signOut()
                    if (error) {
                      Alert.alert('Error', 'Failed to sign out')
                    }
                  }}
                  className="bg-gray-200 px-4 py-2 rounded-lg"
                >
                  <Text className="text-gray-700 font-medium">Sign Out</Text>
                </TouchableOpacity>
              </View>
              
              {/* Main Heading */}
              <Text className="text-3xl font-bold text-red-600 text-center mb-2">
                🚨 Where is the Imposter? 🚨
              </Text>
              <Text className="text-gray-600 text-center text-lg">
                Tap a location to vote
              </Text>
            </View>

            {/* Location List - Sorted by Vote Count */}
            {polls[0] && (
              <View>
                {polls[0].poll_options
                  .sort((a, b) => (b.votes_count || 0) - (a.votes_count || 0)) // Sort by votes descending
                  .map((option) => {
                  const isSelected = selectedOptions[polls[0].id] === option.id
                  // const totalVotes = polls[0].poll_options.reduce((sum, opt) => sum + (opt.votes_count || 0), 0)
                  // const percentage = totalVotes > 0 && option.votes_count > 0 ? Math.round((option.votes_count / totalVotes) * 100) : 0
                  
                  return (
                    <TouchableOpacity
                      key={option.id}
                      onPress={() => vote(polls[0].id, option.id)}
                      className={`
                        w-full mb-3 p-4 rounded-2xl border-2 flex-row items-center justify-between
                        ${isSelected 
                          ? 'bg-blue-100 border-blue-400 shadow-lg' 
                          : 'bg-white border-gray-200 shadow-sm'
                        }
                        active:scale-98
                      `}
                      activeOpacity={0.7}
                    >
                      {/* Left side - Icon and Place name */}
                      <View className="flex-row items-center flex-1">
                        <Text className="text-2xl mr-3">
                          {getLocationEmoji(option.label)}
                        </Text>
                        <View className="flex-1">
                          <Text className={`text-lg font-semibold ${
                            isSelected ? 'text-blue-800' : 'text-gray-800'
                          }`}>
                            {option.label}
                          </Text>
                          {isSelected && (
                            <Text className="text-blue-600 text-sm font-medium">Your Vote</Text>
                          )}
                        </View>
                      </View>
                      
                      {/* Right side - Vote count */}
                      <View className="items-center">
                        <View className={`px-3 py-1 rounded-full ${
                          isSelected ? 'bg-blue-500' : 'bg-gray-100'
                        }`}>
                          <Text className={`text-lg font-bold ${
                            isSelected ? 'text-white' : 'text-gray-700'
                          }`}>
                            {option.votes_count || 0}
                          </Text>
                        </View>
                        <Text className={`text-xs mt-1 ${
                          isSelected ? 'text-blue-600' : 'text-gray-500'
                        }`}>
                          {option.votes_count === 1 ? 'vote' : 'votes'}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  )
                })}
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}