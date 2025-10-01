import { useEffect, useRef } from 'react'
import { Animated, View } from 'react-native'

export default function ProgressBar({ percentage = 0, color = '#3B82F6', height = 4 }) {
  const animatedWidth = useRef(new Animated.Value(0)).current

  useEffect(() => {
    // Animate to the new percentage
    Animated.timing(animatedWidth, {
      toValue: percentage,
      duration: 600,
      useNativeDriver: false, // Width animations require useNativeDriver: false
    }).start()
  }, [percentage, animatedWidth])

  return (
    <View className="w-full bg-gray-200 rounded-full overflow-hidden" style={{ height }}>
      <Animated.View
        className="h-full rounded-full"
        style={{
          backgroundColor: color,
          width: animatedWidth.interpolate({
            inputRange: [0, 100],
            outputRange: ['0%', '100%'],
            extrapolate: 'clamp',
          }),
        }}
      />
    </View>
  )
}