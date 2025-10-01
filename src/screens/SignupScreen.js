import React, { useState } from 'react'
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
// import { useAuth } from '../lib/AuthContext' // Not needed
import { supabase } from '../lib/supabase'

export default function SignupScreen({ onSwitchToLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  // const { signUp } = useAuth() // Not used, signup is handled directly

  const handleSignup = async () => {
    // Validation
    if (!email || !password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields')
      return
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match')
      return
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long')
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      Alert.alert('Error', 'Please enter a valid email address')
      return
    }

    setLoading(true)
    
    try {
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      })
      
      if (error) {
        Alert.alert('Signup Failed', error.message)
      } else {
        Alert.alert(
          'Account Created!', 
          'Welcome to Track Imposter! You can now start voting.',
          [{ text: 'OK' }]
        )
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
        <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1 }}>
          <View className="flex-1 justify-center px-6 py-8">
            {/* Header */}
            <View className="items-center mb-8">
              <Text className="text-4xl font-bold text-red-600 mb-2">🕵️ Join the Hunt</Text>
              <Text className="text-gray-600 text-lg text-center">
                Create your investigator account
              </Text>
            </View>

            {/* Signup Form */}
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
                  placeholder="Create a password (min 6 characters)"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoComplete="new-password"
                />
              </View>

              {/* Confirm Password Input */}
              <View>
                <Text className="text-gray-700 font-medium mb-2">Confirm Password</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 bg-white text-gray-900"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                  autoComplete="new-password"
                />
              </View>

              {/* Password Requirements */}
              <View className="bg-gray-100 p-3 rounded-lg">
                <Text className="text-gray-600 text-sm">Password requirements:</Text>
                <Text className="text-gray-600 text-sm">• At least 6 characters long</Text>
                <Text className="text-gray-600 text-sm">• Use a unique password</Text>
              </View>

              {/* Signup Button */}
              <TouchableOpacity
                onPress={handleSignup}
                disabled={loading}
                className={`rounded-lg py-4 mt-6 ${
                  loading ? 'bg-gray-400' : 'bg-red-600'
                }`}
              >
                {loading ? (
                  <View className="flex-row justify-center items-center">
                    <ActivityIndicator color="white" size="small" />
                    <Text className="text-white font-semibold text-lg ml-2">Creating Account...</Text>
                  </View>
                ) : (
                  <Text className="text-white font-semibold text-lg text-center">
                    Create Account
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Switch to Login */}
            <View className="mt-8 items-center">
              <Text className="text-gray-600">Already have an account?</Text>
              <TouchableOpacity onPress={onSwitchToLogin} className="mt-2">
                <Text className="text-red-600 font-semibold text-lg">Sign In</Text>
              </TouchableOpacity>
            </View>

            {/* Security Note */}
            <View className="mt-8 p-4 bg-green-50 rounded-lg">
              <Text className="text-green-700 text-sm text-center font-medium">
                🔒 Secure Authentication
              </Text>
              <Text className="text-green-700 text-xs text-center mt-1">
                Your account is protected with industry-standard security
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}