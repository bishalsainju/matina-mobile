import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { BlurView } from 'expo-blur'
import { Ionicons } from '@expo/vector-icons'
import { CARD_GRADIENT } from '../src/colors'
import { F } from '../src/fonts'

// Shared "you need a higher tier" sheet — same dark-glass recipe as the
// filter/likes-info sheets, with a real Upgrade CTA (routes to the Profile
// tab's tier selector) instead of just dismissing.
export default function UpgradeModal({ visible, onClose, onUpgrade, icon = 'lock-closed', title = 'Platinum Required', message, features }) {
  return (
    <Modal visible={visible} animationType="slide" transparent presentationStyle="overFullScreen">
      <View style={s.sheetScrim}>
        <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={onClose} />
        <BlurView intensity={40} tint="dark" style={s.sheet}>
          <View style={s.sheetTint} />
          <View style={s.handle} />
          <View style={s.sheetHeader}>
            <View style={s.sheetHeaderSide} />
            <Text style={s.sheetTitle}>{title}</Text>
            <TouchableOpacity onPress={onClose} hitSlop={16} style={s.sheetHeaderSide}>
              <Ionicons name="close-circle" size={24} color="rgba(255,255,255,0.6)" />
            </TouchableOpacity>
          </View>
          <View style={s.sheetBody}>
            <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.iconWrap}>
              <Ionicons name={icon} size={26} color="#fff" />
            </LinearGradient>
            <Text style={s.message}>{message}</Text>

            {features?.length > 0 && (
              <View style={s.featureList}>
                {features.map(f => (
                  <View key={f} style={s.featureRow}>
                    <Ionicons name="checkmark-circle" size={16} color="#7BE0EF" />
                    <Text style={s.featureText}>{f}</Text>
                  </View>
                ))}
              </View>
            )}

            <TouchableOpacity activeOpacity={0.85} onPress={onUpgrade ?? onClose} style={{ width: '100%' }}>
              <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.upgradeBtn}>
                <Ionicons name="flash" size={14} color="#fff" style={{ marginRight: 6 }} />
                <Text style={s.upgradeBtnText}>Upgrade</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </BlurView>
      </View>
    </Modal>
  )
}

const s = StyleSheet.create({
  sheetScrim:  { flex: 1, backgroundColor: 'rgba(0,0,0,0.25)', justifyContent: 'flex-end' },
  sheet:       { borderTopLeftRadius: 26, borderTopRightRadius: 26, overflow: 'hidden' },
  sheetTint:   { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(43,7,19,0.6)' },
  handle:      { width: 40, height: 4, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.25)', alignSelf: 'center', marginTop: 12, marginBottom: 4 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
  sheetHeaderSide: { width: 60 },
  sheetTitle:  { fontSize: 16.5, fontWeight: '700', fontFamily: F.bold, color: '#fff', textAlign: 'center' },
  sheetBody:   { padding: 24, paddingTop: 22, alignItems: 'center' },

  iconWrap: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginBottom: 16, shadowColor: '#E31C5F', shadowOpacity: 0.4, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  message:  { fontSize: 14.5, fontFamily: F.medium, color: 'rgba(255,255,255,0.85)', textAlign: 'center', lineHeight: 21, marginBottom: 18 },

  featureList: { width: '100%', marginBottom: 22, gap: 10 },
  featureRow:  { flexDirection: 'row', alignItems: 'center', gap: 10 },
  featureText: { fontSize: 13.5, fontFamily: F.regular, color: 'rgba(255,255,255,0.8)', flex: 1 },

  upgradeBtn:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 14 },
  upgradeBtnText: { color: '#fff', fontSize: 15, fontWeight: '700', fontFamily: F.bold },
})
