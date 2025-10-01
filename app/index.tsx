import { StatusBar } from 'expo-status-bar'
import React, { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, Text, View } from 'react-native'
import { AuthProvider, useAuth } from '../src/lib/AuthContext'
import { testConnection } from '../src/lib/supabase'
import LoginScreen from '../src/screens/LoginScreen'
import PollsScreen from '../src/screens/PollsScreen'
import SignupScreen from '../src/screens/SignupScreen'

// Main App Component (wrapped by AuthProvider)
function AppContent() {
  const { user, loading: authLoading } = useAuth()
  const [currentScreen, setCurrentScreen] = useState<'login' | 'signup'>('login')
  const [appReady, setAppReady] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    initializeApp()
  }, [])

  const initializeApp = async () => {
    try {
      console.log('🚀 Starting Track Imposter app...')
      
      // Test Supabase connection
      const connectionOk = await testConnection()
      if (!connectionOk) {
        throw new Error('Failed to connect to Supabase. Please check your credentials in src/lib/supabase.js')
      }
      
      console.log('✅ App initialization complete')
      setAppReady(true)
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error')
      console.error('❌ App initialization failed:', error.message)
      setError(error.message)
      
      // Show user-friendly error
      Alert.alert(
        'Setup Required',
        'Please configure your Supabase credentials in src/lib/supabase.js\n\nSee README_SUPABASE.md for setup instructions.',
        [{ text: 'OK' }]
      )
    }
  }

  // Loading screen
  if (!appReady && !error) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color="#DC2626" />
        <Text className="mt-4 text-gray-600 text-lg">Loading Track Imposter...</Text>
        <Text className="mt-2 text-gray-500 text-sm">Setting up database connection</Text>
      </View>
    )
  }

  // Error screen
  if (error) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 px-6">
        <StatusBar style="dark" />
        <Text className="text-red-600 text-xl font-bold mb-4">Setup Required</Text>
        <Text className="text-gray-700 text-center mb-4">
          Please configure your Supabase credentials to continue.
        </Text>
        <Text className="text-gray-600 text-sm text-center">
          See README_SUPABASE.md for detailed setup instructions.
        </Text>
      </View>
    )
  }

  // Auth loading - checking for existing session
  if (authLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color="#DC2626" />
        <Text className="mt-4 text-gray-600 text-lg">Checking saved login...</Text>
        <Text className="mt-2 text-gray-500 text-sm">Restoring your session</Text>
      </View>
    )
  }

  // Show authentication screens if user not logged in
  if (!user) {
    return (
      <View className="flex-1 bg-gray-50">
        <StatusBar style="dark" />
        {currentScreen === 'login' ? (
          <LoginScreen onSwitchToSignup={() => setCurrentScreen('signup')} />
        ) : (
          <SignupScreen onSwitchToLogin={() => setCurrentScreen('login')} />
        )}
      </View>
    )
  }

  // Main app (user is authenticated)
  return (
    <View className="flex-1 bg-gray-50">
      <StatusBar style="dark" />
      <PollsScreen />
    </View>
  )
}

// Root component with AuthProvider
export default function Index() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
