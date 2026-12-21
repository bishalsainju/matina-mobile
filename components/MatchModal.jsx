import { View, Text, StyleSheet, Modal, Image, TouchableOpacity } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { CARD_GRADIENT } from '../src/colors'
import { F } from '../src/fonts'
import LikeIcon from './LikeIcon'

// Full-screen "It's a Match!" celebration — shared between Discover's swipe
// flow and the Liked Me tab's like action, so a mutual like reads the same
// way no matter where it happens.
export default function MatchModal({ myProfile, profile, onDismiss, onMessage }) {
  const myPhoto    = myProfile?.photos?.[0]
  const myName     = myProfile?.name || 'You'
  const theirPhoto = profile?.photos?.[0]
  const theirName  = profile?.name || ''

  return (
    <Modal visible={!!profile} transparent animationType="fade" presentationStyle="overFullScreen">
      <View style={s.matchScrim}>
        <LinearGradient colors={['#2B0713', '#0D1B2A']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
        <Text style={s.matchTitle}>It's a Match!</Text>
        <Text style={s.matchSub}>{theirName ? `You and ${theirName} liked each other` : 'You liked each other'}</Text>

        <View style={s.matchAvatarRow}>
          <View style={[s.matchAvatarWrap, { marginRight: -24, zIndex: 2 }]}>
            {myPhoto ? (
              <Image source={{ uri: myPhoto }} style={s.matchAvatarImg} />
            ) : (
              <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.matchAvatarImg}>
                <Text style={s.matchAvatarInitial}>{myName[0]}</Text>
              </LinearGradient>
            )}
          </View>
          <View style={[s.matchAvatarWrap, { marginLeft: -24, zIndex: 1 }]}>
            {theirPhoto ? (
              <Image source={{ uri: theirPhoto }} style={s.matchAvatarImg} />
            ) : (
              <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.matchAvatarImg}>
                <Text style={s.matchAvatarInitial}>{(theirName || '?')[0]}</Text>
              </LinearGradient>
            )}
          </View>
        </View>

        <TouchableOpacity activeOpacity={0.85} onPress={onMessage} style={{ width: '100%' }}>
          <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.matchMsgBtn}>
            <LikeIcon size={18} color="#fff" />
            <Text style={s.matchMsgBtnText}>Send a Message</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity activeOpacity={0.7} onPress={onDismiss} style={s.matchKeepBtn}>
          <Text style={s.matchKeepBtnText}>Keep Swiping</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  )
}

const s = StyleSheet.create({
  matchScrim:        { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  matchTitle:        { fontSize: 34, fontWeight: '800', fontFamily: F.extrabold, color: '#fff', marginBottom: 8, textAlign: 'center' },
  matchSub:          { fontSize: 15, fontFamily: F.medium, color: 'rgba(255,255,255,0.75)', textAlign: 'center', marginBottom: 36 },
  matchAvatarRow:    { flexDirection: 'row', marginBottom: 44 },
  matchAvatarWrap:   { width: 128, height: 128, borderRadius: 64, borderWidth: 3, borderColor: '#0D1B2A', overflow: 'hidden' },
  matchAvatarImg:    { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  matchAvatarInitial:{ fontSize: 44, fontWeight: '800', fontFamily: F.extrabold, color: '#fff' },
  matchMsgBtn:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16, width: '100%', borderRadius: 14 },
  matchMsgBtnText:   { color: '#fff', fontSize: 16, fontWeight: '700', fontFamily: F.bold },
  matchKeepBtn:      { marginTop: 18, paddingVertical: 8 },
  matchKeepBtnText:  { color: 'rgba(255,255,255,0.65)', fontSize: 14, fontFamily: F.medium },
})
