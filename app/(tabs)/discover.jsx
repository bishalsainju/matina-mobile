import { useEffect, useState, useRef } from 'react'
import {
  View, Text, StyleSheet, PanResponder, Animated,
  TouchableOpacity, ActivityIndicator, Dimensions, ScrollView,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { api } from '../../src/api'
import { colors } from '../../src/colors'

const SCREEN_W   = Dimensions.get('window').width
const SWIPE_THRESHOLD = SCREEN_W * 0.3
const DAILY_LIMIT    = 10
const TODAY = () => new Date().toISOString().slice(0, 10)

function avatarGradient(seed) {
  const h = parseInt(seed) || 30
  return [`hsl(${h},80%,75%)`, `hsl(${(h + 40) % 360},70%,55%)`]
}

export default function Discover() {
  const [profiles, setProfiles]   = useState([])
  const [index,    setIndex]      = useState(0)
  const [loading,  setLoading]    = useState(true)
  const [toast,    setToast]      = useState('')
  const [dailyCount, setDailyCount] = useState(0)
  const [history,  setHistory]    = useState([])

  const pan  = useRef(new Animated.ValueXY()).current
  const tilt = pan.x.interpolate({ inputRange: [-SCREEN_W, 0, SCREEN_W], outputRange: ['-12deg', '0deg', '12deg'] })

  useEffect(() => { loadProfiles() }, [])

  async function loadProfiles() {
    setLoading(true)
    try {
      const data = await api.discover({ location_scope: 'everywhere' })
      setProfiles(data)
    } catch (e) {
      showToast('Could not load profiles')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    AsyncStorage.getItem('nh_daily').then(raw => {
      if (!raw) return
      const { date, count } = JSON.parse(raw)
      if (date === TODAY()) setDailyCount(count)
    })
  }, [])

  async function bumpDaily() {
    const count = dailyCount + 1
    setDailyCount(count)
    await AsyncStorage.setItem('nh_daily', JSON.stringify({ date: TODAY(), count }))
  }

  function showToast(msg) {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const panResponder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
    onPanResponderRelease: (_, { dx }) => {
      if (dx > SWIPE_THRESHOLD)       commitSwipe('like')
      else if (dx < -SWIPE_THRESHOLD) commitSwipe('pass')
      else Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start()
    },
  })).current

  function commitSwipe(action) {
    const profile = profiles[index]
    if (!profile) return

    const dir = action === 'like' ? SCREEN_W * 1.5 : -SCREEN_W * 1.5
    Animated.timing(pan, { toValue: { x: dir, y: 0 }, duration: 200, useNativeDriver: false }).start(async () => {
      pan.setValue({ x: 0, y: 0 })
      setHistory(h => [...h, { profile, index }])
      setIndex(i => i + 1)
      bumpDaily()
      if (action === 'like') {
        try {
          const res = await api.like(profile.user_id)
          if (res.match) showToast("It's a match! 💕")
        } catch {}
      } else {
        try { await api.pass(profile.user_id) } catch {}
      }
    })
  }

  async function undo() {
    if (history.length === 0) return showToast('Nothing to undo')
    const last = history[history.length - 1]
    setHistory(h => h.slice(0, -1))
    setIndex(last.index)
    const count = Math.max(0, dailyCount - 1)
    setDailyCount(count)
    await AsyncStorage.setItem('nh_daily', JSON.stringify({ date: TODAY(), count }))
  }

  if (loading) return (
    <SafeAreaView style={s.center}>
      <ActivityIndicator size="large" color={colors.primary} />
    </SafeAreaView>
  )

  if (dailyCount >= DAILY_LIMIT) return (
    <SafeAreaView style={s.center}>
      <Text style={s.oosIcon}>✨</Text>
      <Text style={s.oosHead}>You're out of free swipes</Text>
      <Text style={s.oosBody}>Upgrade to Premium for unlimited swipes</Text>
      <TouchableOpacity style={s.upgradeBtn}><Text style={s.upgradeBtnText}>Upgrade to Premium</Text></TouchableOpacity>
      <TouchableOpacity onPress={async () => { await AsyncStorage.removeItem('nh_daily'); setDailyCount(0) }}>
        <Text style={{ color: colors.fg3, marginTop: 12, fontSize: 13 }}>Reset (dev)</Text>
      </TouchableOpacity>
    </SafeAreaView>
  )

  const profile = profiles[index]
  if (!profile) return (
    <SafeAreaView style={s.center}>
      <Text style={{ fontSize: 40 }}>🎉</Text>
      <Text style={s.oosHead}>You've seen everyone!</Text>
      <Text style={s.oosBody}>Check back later for new profiles</Text>
      <TouchableOpacity style={s.upgradeBtn} onPress={loadProfiles}>
        <Text style={s.upgradeBtnText}>Refresh</Text>
      </TouchableOpacity>
    </SafeAreaView>
  )

  const [c1, c2] = avatarGradient(profile.avatar_seed)

  return (
    <SafeAreaView style={s.root}>
      {toast ? <View style={s.toast}><Text style={s.toastText}>{toast}</Text></View> : null}

      <View style={s.header}>
        <Text style={s.logo}>NepHearts</Text>
        <Text style={s.counter}>{dailyCount}/{DAILY_LIMIT} swipes</Text>
      </View>

      {/* Card */}
      <Animated.View
        style={[s.card, { transform: [{ translateX: pan.x }, { translateY: pan.y }, { rotate: tilt }] }]}
        {...panResponder.panHandlers}
      >
        {/* Avatar area */}
        <View style={[s.photo, { backgroundColor: c1 }]}>
          <View style={s.avatarInner}>
            <Text style={s.avatarInitial}>{(profile.name || '?')[0]}</Text>
          </View>
          {profile.is_verified ? <View style={s.verifiedBadge}><Text style={{ color: '#fff', fontSize: 12, fontWeight: '800' }}>✓</Text></View> : null}

          {/* Like / Pass overlays */}
          <Animated.View style={[s.likeOverlay, { opacity: pan.x.interpolate({ inputRange: [0, SWIPE_THRESHOLD], outputRange: [0, 1] }) }]}>
            <Text style={s.likeText}>LIKE 💚</Text>
          </Animated.View>
          <Animated.View style={[s.passOverlay, { opacity: pan.x.interpolate({ inputRange: [-SWIPE_THRESHOLD, 0], outputRange: [1, 0] }) }]}>
            <Text style={s.passText}>PASS 💔</Text>
          </Animated.View>
        </View>

        {/* Info */}
        <ScrollView style={s.info} contentContainerStyle={s.infoContent} scrollEventThrottle={16}>
          <Text style={s.name}>{profile.name}{profile.age ? `, ${profile.age}` : ''}</Text>
          {profile.city ? <Text style={s.location}>📍 {profile.city}</Text> : null}
          {profile.bio  ? <Text style={s.bio} numberOfLines={3}>{profile.bio}</Text> : null}
          <View style={s.chips}>
            {profile.occupation && <Chip text={`💼 ${profile.occupation}`} />}
            {profile.education  && <Chip text={`🎓 ${profile.education}`} />}
            {profile.height     && <Chip text={`📏 ${profile.height}`} />}
            {profile.religion   && <Chip text={`🕉 ${profile.religion}`} />}
            {profile.drinking   && <Chip text={`🍺 ${profile.drinking}`} />}
          </View>
        </ScrollView>
      </Animated.View>

      {/* Buttons */}
      <View style={s.buttons}>
        <ActionBtn emoji="↩️" onPress={undo}                          color={colors.amber} />
        <ActionBtn emoji="✕"  onPress={() => commitSwipe('pass')}     color="#EF4444"     size />
        <ActionBtn emoji="♥"  onPress={() => commitSwipe('like')}     color={colors.primary} size />
      </View>
    </SafeAreaView>
  )
}

function Chip({ text }) {
  return <View style={s.chip}><Text style={s.chipText}>{text}</Text></View>
}

function ActionBtn({ emoji, onPress, color, size }) {
  return (
    <TouchableOpacity onPress={onPress} style={[s.actionBtn, size && s.actionBtnLg, { borderColor: color }]}>
      <Text style={[s.actionEmoji, size && { fontSize: 26 }]}>{emoji}</Text>
    </TouchableOpacity>
  )
}

const s = StyleSheet.create({
  root:        { flex: 1, backgroundColor: colors.bg },
  center:      { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: colors.bg },
  header:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12 },
  logo:        { fontSize: 22, fontWeight: '800', color: colors.primary },
  counter:     { fontSize: 13, color: colors.fg3 },
  card:        { flex: 1, marginHorizontal: 16, marginBottom: 8, borderRadius: 20, backgroundColor: colors.card, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 20, elevation: 6 },
  photo:       { height: '58%', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  avatarInner: { width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center' },
  avatarInitial: { fontSize: 48, fontWeight: '800', color: '#fff' },
  verifiedBadge: { position: 'absolute', bottom: 12, right: 12, width: 28, height: 28, borderRadius: 14, backgroundColor: colors.emerald, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  likeOverlay: { position: 'absolute', top: 20, left: 20, borderWidth: 3, borderColor: '#22C55E', borderRadius: 8, padding: 6 },
  likeText:    { color: '#22C55E', fontWeight: '800', fontSize: 20 },
  passOverlay: { position: 'absolute', top: 20, right: 20, borderWidth: 3, borderColor: '#EF4444', borderRadius: 8, padding: 6 },
  passText:    { color: '#EF4444', fontWeight: '800', fontSize: 20 },
  info:        { flex: 1 },
  infoContent: { padding: 16 },
  name:        { fontSize: 22, fontWeight: '800', color: colors.fg1, marginBottom: 4 },
  location:    { fontSize: 14, color: colors.fg3, marginBottom: 6 },
  bio:         { fontSize: 14, color: colors.fg2, lineHeight: 20, marginBottom: 10 },
  chips:       { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip:        { backgroundColor: colors.primaryLight, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 },
  chipText:    { fontSize: 12, color: colors.primaryDark, fontWeight: '600' },
  buttons:     { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 16, paddingVertical: 12, paddingBottom: 4 },
  actionBtn:   { width: 52, height: 52, borderRadius: 26, borderWidth: 2, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card },
  actionBtnLg: { width: 64, height: 64, borderRadius: 32 },
  actionEmoji: { fontSize: 20 },
  toast:       { position: 'absolute', top: 100, alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.75)', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, zIndex: 999 },
  toastText:   { color: '#fff', fontWeight: '600', fontSize: 14 },
  oosIcon:     { fontSize: 52, marginBottom: 16 },
  oosHead:     { fontSize: 22, fontWeight: '800', color: colors.fg1, marginBottom: 8, textAlign: 'center' },
  oosBody:     { fontSize: 14, color: colors.fg3, textAlign: 'center', marginBottom: 24 },
  upgradeBtn:  { backgroundColor: colors.primary, borderRadius: 12, paddingHorizontal: 32, paddingVertical: 14 },
  upgradeBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
})
