import { View, StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import Svg, { Defs, RadialGradient, Stop, Circle } from 'react-native-svg'
import { Ionicons } from '@expo/vector-icons'

// Consistent "verified" check mark — emerald gradient with the same glossy
// highlight treatment as the brand logo/app icon (kept distinct from the
// brand red and the diamond-tier cyan, since this is a trust signal, not a
// premium-tier one), used on the avatar, Discover's card, and the profile
// detail photo slider.
export default function VerifiedBadge({ size = 26, ringColor = '#0D1B2A', style }) {
  return (
    <View
      style={[
        {
          width: size, height: size, borderRadius: size / 2, overflow: 'hidden',
          borderWidth: 2, borderColor: ringColor,
          shadowColor: '#059669', shadowOpacity: 0.5, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 4,
        },
        style,
      ]}
    >
      <LinearGradient colors={['#34D399', '#059669']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="shine" cx="32%" cy="24%" r="60%">
            <Stop offset="0" stopColor="#fff" stopOpacity={0.7} />
            <Stop offset="1" stopColor="#fff" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={size / 2} fill="url(#shine)" />
      </Svg>
      <View style={[StyleSheet.absoluteFillObject, { alignItems: 'center', justifyContent: 'center' }]}>
        <Ionicons name="checkmark" size={size * 0.6} color="#fff" />
      </View>
    </View>
  )
}
