import React, { useState } from 'react'
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
// import { useAuth } from '../lib/AuthContext' // Not needed
import { supabase } from '../lib/supabase'

export default function LoginScreen({ onSwitchToSignup }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  // const { signIn } = useAuth() // Not used, login is handled directly

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields')
      return
    }

    setLoading(true)
    
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      
      if (error) {
        Alert.alert('Login Failed', error.message)
      } else {
        console.log('✅ Login successful')
      }
    } catch (_error) {
      Alert.alert('Error', 'An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <View className="flex-1 justify-center px-6">
          {/* Header */}
          <View className="items-center mb-8">
            <Text className="text-4xl font-bold text-red-600 mb-2">🕵️ Track Imposter</Text>
            <Text className="text-gray-600 text-lg text-center">
              Sign in to join the investigation
            </Text>
          </View>

          {/* Login Form */}
          <View className="space-y-4">
            {/* Email Input */}
            <View>
              <Text className="text-gray-700 font-medium mb-2">Email</Text>
              <TextInput
                className="border border-gray-300 rounded-lg px-4 py-3 bg-white text-gray-900"
                placeholder="Enter your email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />
            </View>

            {/* Password Input */}
            <View>
              <Text className="text-gray-700 font-medium mb-2">Password</Text>
              <TextInput
                className="border border-gray-300 rounded-lg px-4 py-3 bg-white text-gray-900"
                placeholder="Enter your password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="current-password"
              />
            </View>

            {/* Login Button */}
            <TouchableOpacity
              onPress={handleLogin}
              disabled={loading}
              className={`rounded-lg py-4 mt-6 ${
                loading ? 'bg-gray-400' : 'bg-red-600'
              }`}
            >
              {loading ? (
                <View className="flex-row justify-center items-center">
                  <ActivityIndicator color="white" size="small" />
                  <Text className="text-white font-semibold text-lg ml-2">Signing In...</Text>
                </View>
              ) : (
                <Text className="text-white font-semibold text-lg text-center">
                  Sign In
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Switch to Signup */}
          <View className="mt-8 items-center">
            <Text className="text-gray-600">Don&apos;t have an account?</Text>
            <TouchableOpacity onPress={onSwitchToSignup} className="mt-2">
              <Text className="text-red-600 font-semibold text-lg">Create Account</Text>
            </TouchableOpacity>
          </View>

          {/* Demo Note */}
          <View className="mt-8 p-4 bg-blue-50 rounded-lg">
            <Text className="text-blue-700 text-sm text-center">
              🔒 Your data is secure with Supabase authentication
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}