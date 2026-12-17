import { Image } from 'react-native'

// The brand heart mark, used everywhere a "like"/dating-intent glyph is shown
// instead of a generic Ionicons heart, so it reads as the Matina logo.
export default function LikeIcon({ size = 18, color = '#fff', style }) {
  return (
    <Image
      source={require('../assets/logo-mark.png')}
      style={[{ width: size, height: size, tintColor: color }, style]}
    />
  )
}
