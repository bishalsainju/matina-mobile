import { useEffect, useState, useRef } from 'react'
import {
  View, Text, StyleSheet, PanResponder, Animated,
  TouchableOpacity, ActivityIndicator, Dimensions, ScrollView,
  Modal, TextInput, Switch,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { api } from '../../src/api'
import { colors } from '../../src/colors'

const SCREEN_W   = Dimensions.get('window').width
const SWIPE_THRESHOLD = SCREEN_W * 0.3
const DAILY_LIMIT    = 10
const TODAY = () => new Date().toISOString().slice(0, 10)

const LOCATION_SCOPES = ['everywhere', 'country', 'state', 'city']
const SCOPE_LABELS = { everywhere: 'Everywhere', country: 'My Country', state: 'My State', city: 'My City' }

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
  const [showFilters, setShowFilters] = useState(false)

  // filter state
  const [locationScope, setLocationScope] = useState('everywhere')
  const [filterCity,    setFilterCity]    = useState('')
  const [filterState,   setFilterState]   = useState('')
  const [filterCountry, setFilterCountry] = useState('')
  const [verifiedOnly,  setVerifiedOnly]  = useState(false)

  // draft filter state (edited in modal, committed on Apply)
  const [draftScope,   setDraftScope]   = useState('everywhere')
  const [draftCity,    setDraftCity]    = useState('')
  const [draftState,   setDraftState]   = useState('')
  const [draftCountry, setDraftCountry] = useState('')
  const [draftVerified, setDraftVerified] = useState(false)

  const pan  = useRef(new Animated.ValueXY()).current
  const tilt = pan.x.interpolate({ inputRange: [-SCREEN_W, 0, SCREEN_W], outputRange: ['-12deg', '0deg', '12deg'] })

  useEffect(() => { loadProfiles() }, [locationScope, filterCity, filterState, filterCountry, verifiedOnly])

  async function loadProfiles() {
    setLoading(true)
    try {
      const params = { location_scope: locationScope }
      if (filterCity)    params.filter_city    = filterCity
      if (filterState)   params.filter_state   = filterState
      if (filterCountry) params.filter_country = filterCountry
      if (verifiedOnly)  params.verified_only  = 'true'
      const data = await api.discover(params)
      setProfiles(data)
      setIndex(0)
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

  function openFilters() {
    setDraftScope(locationScope)
    setDraftCity(filterCity)
    setDraftState(filterState)
    setDraftCountry(filterCountry)
    setDraftVerified(verifiedOnly)
    setShowFilters(true)
  }

  function applyFilters() {
    setLocationScope(draftScope)
    setFilterCity(draftCity.trim())
    setFilterState(draftState.trim())
    setFilterCountry(draftCountry.trim())
    setVerifiedOnly(draftVerified)
    setShowFilters(false)
  }

  function resetFilters() {
    setDraftScope('everywhere')
    setDraftCity('')
    setDraftState('')
    setDraftCountry('')
    setDraftVerified(false)
  }

  // Keep a ref so the PanResponder (created once) always calls the latest commitSwipe
  const commitSwipeRef = useRef(null)

  const panResponder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
    onPanResponderRelease: (_, { dx }) => {
      if (dx > SWIPE_THRESHOLD)       commitSwipeRef.current?.('like')
      else if (dx < -SWIPE_THRESHOLD) commitSwipeRef.current?.('pass')
      else Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start()
    },
  })).current

  function commitSwipe(action) {
    const profile = profiles[index]
    if (!profile) return

    const dir = action === 'pass' ? -SCREEN_W * 1.5 : SCREEN_W * 1.5
    Animated.timing(pan, { toValue: { x: dir, y: action === 'super_like' ? -SCREEN_W : 0 }, duration: 200, useNativeDriver: false }).start(async () => {
      pan.setValue({ x: 0, y: 0 })
      setHistory(h => [...h, { profile, index }])
      setIndex(i => i + 1)
      bumpDaily()
      if (action === 'pass') {
        try { await api.pass(profile.user_id) } catch {}
      } else if (action === 'super_like') {
        try {
          const res = await api.superLike(profile.user_id)
          if (res.matched) showToast("It's a match! 💕")
          else showToast('Super liked! ⭐')
        } catch {}
      } else {
        try {
          const res = await api.like(profile.user_id)
          if (res.matched) showToast("It's a match! 💕")
        } catch {}
      }
    })
  }
  // Update every render so panResponder always calls the latest closure
  commitSwipeRef.current = commitSwipe

  async function undo() {
    if (history.length === 0) return showToast('Nothing to undo')
    const last = history[history.length - 1]
    setHistory(h => h.slice(0, -1))
    setIndex(last.index)
    const count = Math.max(0, dailyCount - 1)
    setDailyCount(count)
    await AsyncStorage.setItem('nh_daily', JSON.stringify({ date: TODAY(), count }))
  }

  const hasActiveFilters = locationScope !== 'everywhere' || filterCity || filterState || filterCountry || verifiedOnly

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

  const [c1] = avatarGradient(profile.avatar_seed)

  return (
    <SafeAreaView style={s.root}>
      {toast ? <View style={s.toast}><Text style={s.toastText}>{toast}</Text></View> : null}

      <View style={s.header}>
        <Text style={s.logo}>NepHearts</Text>
        <View style={s.headerRight}>
          <Text style={s.counter}>{dailyCount}/{DAILY_LIMIT}</Text>
          <TouchableOpacity onPress={openFilters} style={[s.filterBtn, hasActiveFilters && s.filterBtnActive]}>
            <Text style={[s.filterIcon, hasActiveFilters && { color: '#fff' }]}>⚙</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Card */}
      <Animated.View
        style={[s.card, { transform: [{ translateX: pan.x }, { translateY: pan.y }, { rotate: tilt }] }]}
        {...panResponder.panHandlers}
      >
        <View style={[s.photo, { backgroundColor: c1 }]}>
          <View style={s.avatarInner}>
            <Text style={s.avatarInitial}>{(profile.name || '?')[0]}</Text>
          </View>
          {profile.is_verified ? <View style={s.verifiedBadge}><Text style={{ color: '#fff', fontSize: 12, fontWeight: '800' }}>✓</Text></View> : null}

          <Animated.View style={[s.likeOverlay, { opacity: pan.x.interpolate({ inputRange: [0, SWIPE_THRESHOLD], outputRange: [0, 1] }) }]}>
            <Text style={s.likeText}>LIKE 💚</Text>
          </Animated.View>
          <Animated.View style={[s.passOverlay, { opacity: pan.x.interpolate({ inputRange: [-SWIPE_THRESHOLD, 0], outputRange: [1, 0] }) }]}>
            <Text style={s.passText}>PASS 💔</Text>
          </Animated.View>
        </View>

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
        <ActionBtn emoji="↺"  onPress={undo}                               color={colors.amber} />
        <ActionBtn emoji="✕"  onPress={() => commitSwipe('pass')}          color="#EF4444"      size />
        <ActionBtn emoji="⭐" onPress={() => commitSwipe('super_like')}    color="#F59E0B"      />
        <ActionBtn emoji="♥"  onPress={() => commitSwipe('like')}          color={colors.primary} size />
      </View>

      {/* Filter Modal */}
      <Modal visible={showFilters} animationType="slide" transparent presentationStyle="overFullScreen">
        <View style={s.modalOverlay}>
          <View style={s.modalSheet}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Filters</Text>
              <TouchableOpacity onPress={() => setShowFilters(false)}>
                <Text style={s.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={s.modalBody}>
              {/* Location scope */}
              <Text style={s.filterLabel}>Location</Text>
              <View style={s.scopeRow}>
                {LOCATION_SCOPES.map(scope => (
                  <TouchableOpacity
                    key={scope}
                    style={[s.scopeBtn, draftScope === scope && s.scopeBtnActive]}
                    onPress={() => setDraftScope(scope)}
                  >
                    <Text style={[s.scopeBtnText, draftScope === scope && s.scopeBtnTextActive]}>
                      {SCOPE_LABELS[scope]}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Explicit location text filters */}
              <Text style={[s.filterLabel, { marginTop: 16 }]}>Filter by specific location</Text>
              <TextInput
                style={s.textInput}
                placeholder="City (e.g. Kathmandu)"
                placeholderTextColor={colors.fg3}
                value={draftCity}
                onChangeText={setDraftCity}
              />
              <TextInput
                style={s.textInput}
                placeholder="State / Province"
                placeholderTextColor={colors.fg3}
                value={draftState}
                onChangeText={setDraftState}
              />
              <TextInput
                style={s.textInput}
                placeholder="Country (e.g. Nepal)"
                placeholderTextColor={colors.fg3}
                value={draftCountry}
                onChangeText={setDraftCountry}
              />

              {/* Verified only */}
              <View style={s.switchRow}>
                <Text style={s.switchLabel}>Verified profiles only</Text>
                <Switch
                  value={draftVerified}
                  onValueChange={setDraftVerified}
                  trackColor={{ true: colors.primary }}
                  thumbColor="#fff"
                />
              </View>
            </ScrollView>

            <View style={s.modalFooter}>
              <TouchableOpacity style={s.resetBtn} onPress={resetFilters}>
                <Text style={s.resetBtnText}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.applyBtn} onPress={applyFilters}>
                <Text style={s.applyBtnText}>Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo:        { fontSize: 22, fontWeight: '800', color: colors.primary },
  counter:     { fontSize: 13, color: colors.fg3 },
  filterBtn:   { width: 34, height: 34, borderRadius: 17, borderWidth: 1.5, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card },
  filterBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterIcon:  { fontSize: 16, color: colors.fg2 },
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

  // Filter modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalSheet:   { backgroundColor: colors.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '85%' },
  modalHeader:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: colors.border },
  modalTitle:   { fontSize: 18, fontWeight: '800', color: colors.fg1 },
  modalClose:   { fontSize: 18, color: colors.fg3, fontWeight: '600' },
  modalBody:    { padding: 20 },
  filterLabel:  { fontSize: 13, fontWeight: '700', color: colors.fg3, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 },
  scopeRow:     { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  scopeBtn:     { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.card },
  scopeBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  scopeBtnText: { fontSize: 13, fontWeight: '600', color: colors.fg2 },
  scopeBtnTextActive: { color: '#fff' },
  textInput:    { borderWidth: 1.5, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15, color: colors.fg1, backgroundColor: colors.card, marginBottom: 10 },
  switchRow:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderTopWidth: 1, borderTopColor: colors.border, marginTop: 6 },
  switchLabel:  { fontSize: 15, fontWeight: '600', color: colors.fg1 },
  modalFooter:  { flexDirection: 'row', gap: 12, padding: 20, borderTopWidth: 1, borderTopColor: colors.border },
  resetBtn:     { flex: 1, borderWidth: 1.5, borderColor: colors.border, borderRadius: 12, paddingVertical: 14, alignItems: 'center', backgroundColor: colors.card },
  resetBtnText: { fontSize: 15, fontWeight: '700', color: colors.fg2 },
  applyBtn:     { flex: 2, backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  applyBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },
})
