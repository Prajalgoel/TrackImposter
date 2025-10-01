import React from 'react'
import { Text, TouchableOpacity, View } from 'react-native'
import ProgressBar from './ProgressBar'

export default function PollCard({ poll, selectedOptionId, onVote, isImposterTheme = false }) {
  // Calculate total votes
  const totalVotes = poll.poll_options.reduce((sum, option) => sum + option.votes_count, 0)

  const handleOptionPress = (optionId) => {
    // Don't allow voting if already voted
    if (selectedOptionId) {
      return
    }
    onVote(optionId)
  }

  const getOptionPercentage = (votes) => {
    if (totalVotes === 0) return 0
    return Math.round((votes / totalVotes) * 100)
  }

  // Location emojis for different places
  const getLocationEmoji = (label) => {
    const emojiMap = {
      'Library': '📚',
      'Ground': '🏟️',
      'Classroom': '🏫',
      'Cafeteria': '🍽️',
      'Lab': '🧪',
      'Parking': '🚗'
    }
    return emojiMap[label] || '📍'
  }

  return (
    <View className="bg-white rounded-b-lg shadow-sm border border-gray-200 overflow-hidden">
      {/* Remove poll title since it's shown above */}

      {/* Location Options */}
      <View className="px-4 py-4">
        <Text className="text-gray-700 text-center mb-4 font-medium">
          🎯 Select where you think the imposter is hiding:
        </Text>
        
        {poll.poll_options.map((option) => {
          const isSelected = selectedOptionId === option.id
          const percentage = getOptionPercentage(option.votes_count)
          
          return (
            <TouchableOpacity
              key={option.id}
              onPress={() => handleOptionPress(option.id)}
              disabled={!!selectedOptionId}
              className={`
                mb-3 last:mb-0 rounded-lg border-2 p-4
                ${isSelected 
                  ? 'bg-red-50 border-red-300 shadow-md' 
                  : selectedOptionId 
                    ? 'bg-gray-50 border-gray-200' 
                    : 'bg-white border-gray-300 active:bg-gray-50 shadow-sm'
                }
                ${!selectedOptionId ? 'active:scale-[0.98]' : ''}
              `}
              activeOpacity={selectedOptionId ? 1 : 0.7}
            >
              {/* Location Header */}
              <View className="flex-row justify-between items-center mb-3">
                <View className="flex-row items-center flex-1">
                  <Text className="text-2xl mr-3">{getLocationEmoji(option.label)}</Text>
                  <Text 
                    className={`text-lg font-bold flex-1 ${
                      isSelected ? 'text-red-700' : 'text-gray-800'
                    }`}
                  >
                    {option.label}
                  </Text>
                  
                  {/* Checkmark for selected option */}
                  {isSelected && (
                    <View className="ml-2 bg-green-500 rounded-full p-1">
                      <Text className="text-white text-sm font-bold">✓</Text>
                    </View>
                  )}
                </View>
                
                {/* Vote count */}
                <Text className={`text-sm font-bold ml-2 ${
                  isSelected ? 'text-red-600' : 'text-gray-600'
                }`}>
                  {option.votes_count} suspect{option.votes_count !== 1 ? 's' : ''}
                </Text>
              </View>

              {/* Progress Bar */}
              {totalVotes > 0 && (
                <View className="mt-2">
                  <ProgressBar 
                    percentage={percentage}
                    color={isSelected ? '#DC2626' : '#6B7280'}
                  />
                  <Text className={`text-xs mt-1 text-center font-medium ${
                    isSelected ? 'text-red-600' : 'text-gray-500'
                  }`}>
                    {percentage}% of investigators think imposter is here
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          )
        })}
      </View>

      {/* Investigation Summary */}
      <View className="px-4 py-4 bg-red-50 border-t border-red-200">
        <Text className="text-sm text-red-700 text-center font-medium">
          🔍 Total Investigators: {totalVotes}
          {selectedOptionId && (
            <Text className="text-green-600 font-bold"> • Your Vote Recorded ✓</Text>
          )}
        </Text>
        {!selectedOptionId && totalVotes > 0 && (
          <Text className="text-xs text-red-600 text-center mt-1">
            Join the investigation! Cast your vote above.
          </Text>
        )}
      </View>
    </View>
  )
}