// Simple real-time fix for PollsScreen.js
// Replace the subscribeToVoteUpdates function with this simplified version

const subscribeToVoteUpdates = () => {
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
        console.log('📊 Realtime update received:', payload.new)
        handleRealtimeUpdate(payload.new)
      }
    )
    .subscribe((status) => {
      console.log('📡 Subscription status:', status)
    })

  // Return cleanup function
  const cleanup = () => {
    console.log('🔌 Cleaning up subscription')
    channel.unsubscribe()
  }
  
  return cleanup
}