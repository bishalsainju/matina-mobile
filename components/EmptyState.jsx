import { View, Text, StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { CARD_GRADIENT } from '../src/colors'
import { F } from '../src/fonts'

// Shared "nothing here yet" layout — gradient icon badge with brand glow,
// bold heading, muted body copy, optional action buttons passed as children.
export default function EmptyState({ icon, title, body, children }) {
  return (
    <View style={s.wrap}>
      <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.iconWrap}>
        <Ionicons name={icon} size={30} color="#fff" />
      </LinearGradient>
      <Text style={s.title}>{title}</Text>
      {body ? <Text style={s.body}>{body}</Text> : null}
      {children}
    </View>
  )
}

const s = StyleSheet.create({
  wrap:     { alignItems: 'center', paddingHorizontal: 16 },
  iconWrap: {
    width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center',
    marginBottom: 20, shadowColor: '#E31C5F', shadowOpacity: 0.4, shadowRadius: 18, shadowOffset: { width: 0, height: 6 }, elevation: 8,
  },
  title: { fontSize: 20, fontWeight: '700', fontFamily: F.bold, color: '#fff', marginBottom: 8, textAlign: 'center' },
  body:  { fontSize: 14, fontFamily: F.regular, color: 'rgba(255,255,255,0.55)', textAlign: 'center', lineHeight: 20 },
})
