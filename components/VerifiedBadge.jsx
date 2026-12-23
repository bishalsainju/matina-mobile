import { StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'

// Consistent "verified" check mark — emerald gradient (kept distinct from the
// brand red and the diamond-tier cyan, since this is a trust signal, not a
// premium-tier one), used on the avatar, Discover's card, and the profile
// detail photo slider.
export default function VerifiedBadge({ size = 26, ringColor = '#0D1B2A', style }) {
  return (
    <LinearGradient
      colors={['#34D399', '#059669']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        {
          width: size, height: size, borderRadius: size / 2,
          alignItems: 'center', justifyContent: 'center',
          borderWidth: 2, borderColor: ringColor,
          shadowColor: '#059669', shadowOpacity: 0.5, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 4,
        },
        style,
      ]}
    >
      <Ionicons name="checkmark-sharp" size={size * 0.58} color="#fff" />
    </LinearGradient>
  )
}
