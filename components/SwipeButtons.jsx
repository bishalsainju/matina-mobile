import { TouchableOpacity, View, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { BlurView } from 'expo-blur'
import LikeIcon from './LikeIcon'

// Frosted-glass action button — undo / pass / super-like. Shared between
// Discover's swipe card and Likes tab cards so the action controls read as
// one consistent system across the app.
export function GhostBtn({ icon, onPress, color, size, renderIcon }) {
  return (
    <TouchableOpacity onPress={onPress} style={[s.ghostBtn, size && s.ghostBtnLg]}>
      <BlurView intensity={30} tint="light" style={StyleSheet.absoluteFill} />
      <View style={s.ghostBtnTint} />
      {renderIcon ? renderIcon(size ? 24 : 18) : <Ionicons name={icon} size={size ? 24 : 18} color={color} />}
    </TouchableOpacity>
  )
}

// The like CTA — same glass treatment, warm pink tint + glow, brand heart mark.
// `gradient` switches the mark to the full-color "velvet" fill (used when
// there's a real photo behind it for contrast); otherwise it stays plain
// white, same contrast rule as everywhere else gradient/white is conditional.
export function HeartBtn({ onPress, size, gradient }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={[s.heartBtn, size && s.heartBtnLg]}>
      <BlurView intensity={30} tint="light" style={StyleSheet.absoluteFill} />
      <View style={s.heartBtnTint} />
      <LikeIcon size={size ? 24 : 29} color="#fff" gradient={gradient} />
    </TouchableOpacity>
  )
}

const s = StyleSheet.create({
  ghostBtn:     { width: 48, height: 48, borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center' },
  ghostBtnLg:   { width: 58, height: 58, borderRadius: 29 },
  ghostBtnTint: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,255,255,0.16)' },
  heartBtn:     { width: 70, height: 70, borderRadius: 35, overflow: 'hidden', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.45)', alignItems: 'center', justifyContent: 'center', shadowColor: '#FF4D6D', shadowOpacity: 0.4, shadowRadius: 16, elevation: 8 },
  heartBtnLg:   { width: 48, height: 48, borderRadius: 24 },
  heartBtnTint: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,120,140,0.32)' },
})
