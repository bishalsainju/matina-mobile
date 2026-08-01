import { useEffect, useState, useRef, useCallback } from 'react'
import {
  View, Text, StyleSheet, PanResponder, Animated,
  TouchableOpacity, ActivityIndicator, Dimensions, ScrollView,
  Modal, TextInput, Switch, Image,
} from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useFocusEffect } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { api } from '../../src/api'
import { colors } from '../../src/colors'
import { F } from '../../src/fonts'

const SCREEN_W        = Dimensions.get('window').width
const SCREEN_H        = Dimensions.get('window').height
const SWIPE_THRESHOLD = SCREEN_W * 0.3
const SWIPE_UP_THRESH = SCREEN_H * 0.22
const TODAY = () => new Date().toISOString().slice(0, 10)

const LOCATION_SCOPES = ['everywhere', 'country', 'state', 'city']
const SCOPE_LABELS = { everywhere: 'Everywhere', country: 'My Country', state: 'My State', city: 'My City' }

function cardColors(seed) {
  const h = parseInt(seed) || 30
  return [
    `hsl(${h},68%,62%)`,
    `hsl(${(h + 65) % 360},60%,55%)`,
    `hsl(${(h + 130) % 360},72%,66%)`,
  ]
}

export default function Discover() {
  const [profiles,    setProfiles]    = useState([])
  const [index,       setIndex]       = useState(0)
  const [loading,     setLoading]     = useState(true)
  const [toast,       setToast]       = useState('')
  const [dailyCount,  setDailyCount]  = useState(0)
  const [history,     setHistory]     = useState([])
  const [showFilters,   setShowFilters]   = useState(false)
  const [showLikesInfo, setShowLikesInfo] = useState(false)
  const [photoIndex,  setPhotoIndex]  = useState(0)
  const [tier,        setTier]        = useState('free')

  const [locationScope, setLocationScope] = useState('everywhere')
  const [filterCity,    setFilterCity]    = useState('')
  const [filterState,   setFilterState]   = useState('')
  const [filterCountry, setFilterCountry] = useState('')
  const [verifiedOnly,  setVerifiedOnly]  = useState(false)

  const [draftScope,    setDraftScope]    = useState('everywhere')
  const [draftCity,     setDraftCity]     = useState('')
  const [draftState,    setDraftState]    = useState('')
  const [draftCountry,  setDraftCountry]  = useState('')
  const [draftVerified, setDraftVerified] = useState(false)

  const canUndo      = ['gold', 'platinum', 'diamond'].includes(tier)
  const canSuperLike = ['platinum', 'diamond'].includes(tier)
  const canLocFilter = tier === 'diamond'
  const limit        = tier === 'gold' ? 50 : tier === 'platinum' ? 150 : tier === 'diamond' ? Infinity : 10

  const pan = useRef(new Animated.ValueXY()).current

  const tilt = pan.x.interpolate({
    inputRange: [-SCREEN_W, 0, SCREEN_W],
    outputRange: ['-12deg', '0deg', '12deg'],
  })
  const likeOpacity = pan.x.interpolate({
    inputRange: [0, SWIPE_THRESHOLD],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  })
  const passOpacity = pan.x.interpolate({
    inputRange: [-SWIPE_THRESHOLD, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  })
  const superLikeOpacity = pan.y.interpolate({
    inputRange: [-SWIPE_UP_THRESH, -SWIPE_UP_THRESH * 0.3],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  })

  useEffect(() => { loadProfiles() }, [locationScope, filterCity, filterState, filterCountry, verifiedOnly])
  useEffect(() => { setPhotoIndex(0) }, [index])

  useFocusEffect(useCallback(() => {
    AsyncStorage.getItem('nh_tier').then(v => setTier(v || 'free'))
  }, []))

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
    } catch {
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

  async function openFilters() {
    const t = await AsyncStorage.getItem('nh_tier')
    setTier(t || 'free')
    setDraftScope(locationScope)
    setDraftCity(filterCity)
    setDraftState(filterState)
    setDraftCountry(filterCountry)
    setDraftVerified(verifiedOnly)
    setShowFilters(true)
  }

  function applyFilters() {
    setLocationScope(draftScope)
    setFilterCity(canLocFilter ? draftCity.trim() : '')
    setFilterState(canLocFilter ? draftState.trim() : '')
    setFilterCountry(canLocFilter ? draftCountry.trim() : '')
    setVerifiedOnly(canLocFilter ? draftVerified : false)
    setShowFilters(false)
  }

  function resetFilters() {
    setDraftScope('everywhere')
    setDraftCity('')
    setDraftState('')
    setDraftCountry('')
    setDraftVerified(false)
  }

  const startXRef      = useRef(0)
  const commitSwipeRef = useRef(null)

  const panResponder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: (evt) => {
      startXRef.current = evt.nativeEvent.locationX
    },
    onPanResponderMove: Animated.event(
      [null, { dx: pan.x, dy: pan.y }],
      { useNativeDriver: false }
    ),
    onPanResponderRelease: (_, { dx, dy }) => {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
        const cardW = SCREEN_W - 32
        commitSwipeRef.current?.(startXRef.current < cardW / 2 ? 'photo_prev' : 'photo_next')
        return
      }
      if (dy < -SWIPE_UP_THRESH)       commitSwipeRef.current?.('super_like')
      else if (dx > SWIPE_THRESHOLD)   commitSwipeRef.current?.('like')
      else if (dx < -SWIPE_THRESHOLD)  commitSwipeRef.current?.('pass')
      else Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start()
    },
  })).current

  function commitSwipe(action) {
    if (action === 'photo_prev') { setPhotoIndex(i => Math.max(0, i - 1)); return }
    if (action === 'photo_next') { setPhotoIndex(i => Math.min(2, i + 1)); return }

    if (action === 'super_like' && !canSuperLike) {
      Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start()
      showToast('Super Like requires Platinum or Diamond ⭐')
      return
    }

    const profile = profiles[index]
    if (!profile) return

    const xDir = action === 'pass' ? -SCREEN_W * 1.5 : action === 'super_like' ? 0 : SCREEN_W * 1.5
    const yDir = action === 'super_like' ? -SCREEN_H * 1.5 : 0

    Animated.timing(pan, {
      toValue: { x: xDir, y: yDir },
      duration: 220,
      useNativeDriver: false,
    }).start(async () => {
      pan.setValue({ x: 0, y: 0 })
      setHistory(h => [...h, { profile, index, action }])
      setIndex(i => i + 1)
      if (action !== 'pass') bumpDaily()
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

  commitSwipeRef.current = commitSwipe

  async function undo() {
    if (history.length === 0) return showToast('Nothing to undo')
    const last = history[history.length - 1]
    setHistory(h => h.slice(0, -1))
    setIndex(last.index)
    if (last.action !== 'pass') {
      const count = Math.max(0, dailyCount - 1)
      setDailyCount(count)
      await AsyncStorage.setItem('nh_daily', JSON.stringify({ date: TODAY(), count }))
    }
  }

  const hasActiveFilters = locationScope !== 'everywhere' || filterCity || filterState || filterCountry || verifiedOnly
  const counterText = limit === Infinity ? `${dailyCount}/∞` : `${dailyCount}/${limit}`

  if (loading) return (
    <SafeAreaView style={s.center}>
      <ActivityIndicator size="large" color={colors.primary} />
    </SafeAreaView>
  )

  if (limit !== Infinity && dailyCount >= limit) return (
    <SafeAreaView style={s.center}>
      <Text style={{ fontSize: 44 }}>✨</Text>
      <Text style={s.oosHead}>Daily limit reached</Text>
      <Text style={s.oosBody}>
        {tier === 'free'
          ? "You've used all 10 free likes today. Upgrade to Gold for 50 likes/day."
          : `You've used all ${limit} likes today. Check back tomorrow.`}
      </Text>
      <TouchableOpacity onPress={async () => { await AsyncStorage.removeItem('nh_daily'); setDailyCount(0) }}>
        <Text style={{ color: colors.fg3, marginTop: 16, fontSize: 13, fontFamily: F.regular }}>Reset (dev)</Text>
      </TouchableOpacity>
    </SafeAreaView>
  )

  const profile = profiles[index]
  const photos  = profile ? cardColors(profile.avatar_seed) : []

  return (
    <SafeAreaView style={s.root}>
      {toast ? <View style={s.toast}><Text style={s.toastText}>{toast}</Text></View> : null}

      {/* Header */}
      <View style={s.header}>
        <View style={s.logoRow}>
          <Image source={require('../../assets/logo-mark.png')} style={s.logoImg} />
          <Text style={s.logo}>Matina</Text>
        </View>
        <View style={s.headerRight}>
          <TouchableOpacity onPress={() => setShowLikesInfo(true)} hitSlop={10}>
            <Text style={s.counter}>{counterText}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={openFilters}
            style={[s.filterBtn, hasActiveFilters && s.filterBtnActive]}
          >
            <Ionicons
              name="options-outline"
              size={18}
              color={hasActiveFilters ? '#fff' : colors.fg2}
            />
          </TouchableOpacity>
        </View>
      </View>

      {profile ? (
        <>
          {/* Full-bleed card */}
          <Animated.View
            style={[s.card, { transform: [{ translateX: pan.x }, { translateY: pan.y }, { rotate: tilt }] }]}
            {...panResponder.panHandlers}
          >
            {/* Photo background */}
            <View style={[s.cardBg, { backgroundColor: photos[photoIndex] }]}>
              <View style={s.avatarInner}>
                <Text style={s.avatarInitial}>{(profile.name || '?')[0]}</Text>
              </View>
            </View>

            {/* Photo dots */}
            <View style={s.photoDots}>
              {photos.map((_, i) => (
                <View key={i} style={[s.photoDot, i === photoIndex && s.photoDotActive]} />
              ))}
            </View>

            {/* Verified badge */}
            {!!profile.is_verified && (
              <View style={s.verifiedBadge}>
                <Text style={{ color: '#fff', fontWeight: '800', fontSize: 11 }}>✓</Text>
              </View>
            )}

            {/* Swipe stamps */}
            <Animated.View style={[s.likeStamp, { opacity: likeOpacity }]}>
              <Text style={s.likeStampText}>LIKE 💚</Text>
            </Animated.View>
            <Animated.View style={[s.passStamp, { opacity: passOpacity }]}>
              <Text style={s.passStampText}>PASS 💔</Text>
            </Animated.View>
            {canSuperLike && (
              <Animated.View style={[s.superStampWrap, { opacity: superLikeOpacity }]}>
                <View style={s.superStamp}>
                  <Text style={s.superStampText}>SUPER LIKE ⭐</Text>
                </View>
              </Animated.View>
            )}

            {/* Bottom overlay */}
            <View style={s.infoOverlay}>
              <Text style={s.name} numberOfLines={1}>
                {profile.name}{profile.age ? `, ${profile.age}` : ''}
              </Text>

              {photoIndex === 0 && profile.city ? (
                <Text style={s.location} numberOfLines={1}>📍 {profile.city}</Text>
              ) : null}

              {photoIndex === 1 && profile.bio ? (
                <Text style={s.bio} numberOfLines={3}>{profile.bio}</Text>
              ) : null}

              {photoIndex === 2 ? (
                <View style={s.chips}>
                  {profile.occupation && <Chip icon="briefcase-outline" text={profile.occupation} />}
                  {profile.education  && <Chip icon="school-outline"    text={profile.education} />}
                  {profile.religion   && <Chip icon="infinite-outline"  text={profile.religion} />}
                  {profile.height     && <Chip icon="resize-outline"    text={profile.height} />}
                  {profile.drinking   && <Chip icon="wine-outline"      text={profile.drinking} />}
                </View>
              ) : null}

              {/* Action buttons */}
              <View style={s.overlayButtons}>
                {canUndo && (
                  <ActionBtn icon="arrow-undo-outline" onPress={undo} color={colors.amber} />
                )}
                <ActionBtn icon="close" onPress={() => commitSwipe('pass')} color="#EF4444" size />
                <LikeBtn onPress={() => commitSwipe('like')} />
              </View>
            </View>
          </Animated.View>
        </>
      ) : (
        <View style={s.oosContainer}>
          <Text style={{ fontSize: 44 }}>🎉</Text>
          <Text style={s.oosHead}>You've seen everyone!</Text>
          <Text style={s.oosBody}>
            {hasActiveFilters
              ? 'No more profiles match your filters. Try widening them.'
              : 'Check back later for new profiles.'}
          </Text>
          {hasActiveFilters && (
            <TouchableOpacity style={[s.upgradeBtn, s.outlineBtn]} onPress={openFilters}>
              <Text style={[s.upgradeBtnText, { color: colors.primary }]}>Change Filters</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={[s.upgradeBtn, { marginTop: 10 }]} onPress={loadProfiles}>
            <Text style={s.upgradeBtnText}>Refresh</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Likes info modal */}
      <Modal visible={showLikesInfo} animationType="slide" transparent presentationStyle="overFullScreen">
        <View style={s.modalOverlay}>
          <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => setShowLikesInfo(false)} />
          <View style={[s.modalSheet, { maxHeight: '60%' }]}>
            <View style={s.handle} />
            <View style={s.modalHeader}>
              <View style={s.modalHeaderSide} />
              <Text style={s.modalTitle}>Daily Likes</Text>
              <TouchableOpacity onPress={() => setShowLikesInfo(false)} hitSlop={16} style={s.modalHeaderSide}>
                <Ionicons name="close-circle" size={26} color={colors.fg3} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={s.modalBody} showsVerticalScrollIndicator={false}>
              {/* Tier badge */}
              {(() => {
                const tierMeta = {
                  free:     { label: 'Free',       color: colors.fg3,  icon: '☁️' },
                  gold:     { label: 'Gold',        color: '#F59E0B',   icon: '🥇' },
                  platinum: { label: 'Platinum',    color: '#8B5CF6',   icon: '🔷' },
                  diamond:  { label: 'Diamond',     color: '#06B6D4',   icon: '💎' },
                }
                const meta = tierMeta[tier] || tierMeta.free
                const used = dailyCount
                const total = limit === Infinity ? null : limit
                const pct = total ? Math.min(used / total, 1) : 0

                return (
                  <>
                    <View style={s.liTierRow}>
                      <Text style={s.liTierIcon}>{meta.icon}</Text>
                      <View style={{ flex: 1 }}>
                        <Text style={[s.liTierLabel, { color: meta.color }]}>{meta.label} Plan</Text>
                        <Text style={s.liTierSub}>
                          {total ? `${total} likes per day` : 'Unlimited likes'}
                        </Text>
                      </View>
                    </View>

                    {/* Progress */}
                    <View style={s.liProgressCard}>
                      <View style={s.liProgressTop}>
                        <Text style={s.liProgressLabel}>Used today</Text>
                        <Text style={[s.liProgressCount, { color: meta.color }]}>
                          {used}{total ? `/${total}` : ''}
                        </Text>
                      </View>
                      {total ? (
                        <View style={s.liTrack}>
                          <View style={[s.liFill, { width: `${pct * 100}%`, backgroundColor: meta.color }]} />
                        </View>
                      ) : (
                        <View style={s.liInfiniteRow}>
                          <Ionicons name="infinite-outline" size={22} color={meta.color} />
                          <Text style={[s.liInfiniteText, { color: meta.color }]}>Unlimited</Text>
                        </View>
                      )}
                      <Text style={s.liReset}>Resets at midnight · local time</Text>
                    </View>

                    {/* Upgrade nudge */}
                    {tier !== 'diamond' && (
                      <View style={s.liUpgradeCard}>
                        <Text style={s.liUpgradeTitle}>
                          {tier === 'free'     ? '🚀 Get 5× more likes' :
                           tier === 'gold'     ? '✨ Get 3× more likes' :
                                                '💫 Go unlimited'}
                        </Text>
                        <Text style={s.liUpgradeSub}>
                          {tier === 'free'     ? 'Upgrade to Gold for 50 likes/day' :
                           tier === 'gold'     ? 'Upgrade to Platinum for 150 likes/day + Super Like' :
                                                'Upgrade to Diamond for unlimited likes + all features'}
                        </Text>
                      </View>
                    )}

                    {/* Dev reset */}
                    <TouchableOpacity
                      style={s.liDevReset}
                      onPress={async () => {
                        await AsyncStorage.removeItem('nh_daily')
                        setDailyCount(0)
                        setShowLikesInfo(false)
                      }}
                    >
                      <Text style={s.liDevResetText}>Reset counter (dev)</Text>
                    </TouchableOpacity>
                  </>
                )
              })()}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Filter modal */}
      <Modal visible={showFilters} animationType="slide" transparent presentationStyle="overFullScreen">
        <View style={s.modalOverlay}>
          <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => setShowFilters(false)} />

          <View style={s.modalSheet}>
            <View style={s.handle} />

            <View style={s.modalHeader}>
              <TouchableOpacity onPress={resetFilters} hitSlop={12} style={s.modalHeaderSide}>
                <Text style={s.resetLink}>Reset</Text>
              </TouchableOpacity>
              <Text style={s.modalTitle}>Filters</Text>
              <TouchableOpacity onPress={() => setShowFilters(false)} hitSlop={16} style={s.modalHeaderSide}>
                <Ionicons name="close-circle" size={26} color={colors.fg3} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={s.modalBody} showsVerticalScrollIndicator={false}>
              <Text style={s.sectionLabel}>Show me people from</Text>
              <View style={s.scopeGrid}>
                {LOCATION_SCOPES.map(scope => (
                  <TouchableOpacity
                    key={scope}
                    style={[s.scopeBtn, draftScope === scope && s.scopeBtnActive]}
                    onPress={() => setDraftScope(scope)}
                  >
                    {draftScope === scope && (
                      <Ionicons name="checkmark-circle" size={15} color="#fff" style={{ marginRight: 4 }} />
                    )}
                    <Text style={[s.scopeBtnText, draftScope === scope && s.scopeBtnTextActive]}>
                      {SCOPE_LABELS[scope]}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={s.sectionHeader}>
                <Text style={s.sectionLabel}>Specific location</Text>
                {!canLocFilter && (
                  <View style={s.diamondBadge}>
                    <Text style={s.diamondBadgeText}>💎 Diamond only</Text>
                  </View>
                )}
              </View>

              <View style={[s.inputGroup, !canLocFilter && s.inputGroupLocked]}>
                <TextInput
                  style={s.textInput}
                  placeholder="City  (e.g. Dallas)"
                  placeholderTextColor={colors.fg3}
                  value={draftCity}
                  onChangeText={setDraftCity}
                  editable={canLocFilter}
                />
                <View style={s.inputDivider} />
                <TextInput
                  style={s.textInput}
                  placeholder="State / Province"
                  placeholderTextColor={colors.fg3}
                  value={draftState}
                  onChangeText={setDraftState}
                  editable={canLocFilter}
                />
                <View style={s.inputDivider} />
                <TextInput
                  style={s.textInput}
                  placeholder="Country  (e.g. USA)"
                  placeholderTextColor={colors.fg3}
                  value={draftCountry}
                  onChangeText={setDraftCountry}
                  editable={canLocFilter}
                />
                {!canLocFilter && (
                  <View style={s.lockBanner}>
                    <Ionicons name="lock-closed" size={14} color={colors.fg3} />
                    <Text style={s.lockBannerText}>Upgrade to Diamond to unlock location filters</Text>
                  </View>
                )}
              </View>

              <View style={[s.switchRow, !canLocFilter && { opacity: 0.45 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={s.switchLabel}>Verified profiles only</Text>
                  <Text style={s.switchSub}>Show only verified members</Text>
                </View>
                <Switch
                  value={draftVerified}
                  onValueChange={setDraftVerified}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor="#fff"
                  disabled={!canLocFilter}
                />
              </View>
            </ScrollView>

            <View style={s.modalFooter}>
              <TouchableOpacity style={s.applyBtn} onPress={applyFilters}>
                <Text style={s.applyBtnText}>Apply Filters</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}

function Chip({ icon, text }) {
  return (
    <View style={s.chip}>
      <Ionicons name={icon} size={11} color="#fff" />
      <Text style={s.chipText}>{text}</Text>
    </View>
  )
}

function ActionBtn({ icon, onPress, color, size }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[s.actionBtn, size && s.actionBtnLg, { borderColor: color }]}
    >
      <Ionicons name={icon} size={size ? 28 : 22} color={color} />
    </TouchableOpacity>
  )
}

function LikeBtn({ onPress }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={s.likeBtnWrap}>
      <LinearGradient
        colors={['#FF7A59', '#FF4D6D', '#C22A48']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={s.likeBtnGrad}
      >
        <Ionicons name="heart" size={30} color="#fff" />
      </LinearGradient>
    </TouchableOpacity>
  )
}

const s = StyleSheet.create({
  root:   { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: colors.bg },

  header:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10, backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.border, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 2 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoRow:     { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoImg:     { width: 28, height: 28 },
  logo:        { fontSize: 22, fontWeight: '800', fontFamily: F.extrabold, color: colors.primary },
  counter:     { fontSize: 13, fontFamily: F.regular, color: colors.fg3 },
  filterBtn:       { width: 36, height: 36, borderRadius: 18, borderWidth: 1.5, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card },
  filterBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },

  card:          { flex: 1, overflow: 'hidden', elevation: 8 },
  cardBg:        { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  avatarInner:   { width: 118, height: 118, borderRadius: 59, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' },
  avatarInitial: { fontSize: 54, fontWeight: '800', fontFamily: F.extrabold, color: '#fff' },

  photoDots:      { position: 'absolute', top: 10, left: 10, right: 10, flexDirection: 'row', gap: 4, zIndex: 10 },
  photoDot:       { flex: 1, height: 3, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.38)' },
  photoDotActive: { backgroundColor: 'rgba(255,255,255,0.95)' },

  verifiedBadge: { position: 'absolute', top: 22, right: 14, width: 28, height: 28, borderRadius: 14, backgroundColor: colors.emerald, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff', zIndex: 10 },

  likeStamp:     { position: 'absolute', top: 44, left: 16, borderWidth: 3, borderColor: '#22C55E', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5, transform: [{ rotate: '-15deg' }] },
  likeStampText: { color: '#22C55E', fontWeight: '900', fontFamily: F.extrabold, fontSize: 22 },
  passStamp:     { position: 'absolute', top: 44, right: 16, borderWidth: 3, borderColor: '#EF4444', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5, transform: [{ rotate: '15deg' }] },
  passStampText: { color: '#EF4444', fontWeight: '900', fontFamily: F.extrabold, fontSize: 22 },
  superStampWrap:{ position: 'absolute', top: '38%', left: 0, right: 0, alignItems: 'center' },
  superStamp:    { borderWidth: 3, borderColor: '#F59E0B', borderRadius: 8, paddingHorizontal: 16, paddingVertical: 8 },
  superStampText:{ color: '#F59E0B', fontWeight: '900', fontFamily: F.extrabold, fontSize: 22 },

  infoOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingTop: 72, paddingBottom: 28 },
  name:        { fontSize: 26, fontWeight: '800', fontFamily: F.extrabold, color: '#fff', marginBottom: 4, textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  location:    { fontSize: 15, fontFamily: F.medium, color: '#fff', marginBottom: 4, textShadowColor: 'rgba(0,0,0,0.4)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 },
  bio:         { fontSize: 14, fontFamily: F.regular, color: '#fff', lineHeight: 20, marginBottom: 4, textShadowColor: 'rgba(0,0,0,0.4)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 },
  chips:       { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip:        { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4, flexDirection: 'row', alignItems: 'center', gap: 4 },
  chipText:    { fontSize: 12, fontFamily: F.semibold, color: '#fff' },

  overlayButtons: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 20, marginTop: 18 },
  actionBtn:      { width: 56, height: 56, borderRadius: 28, borderWidth: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.45)', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8, elevation: 5 },
  actionBtnLg:    { width: 68, height: 68, borderRadius: 34 },
  likeBtnWrap:    { shadowColor: '#FF4D6D', shadowOpacity: 0.5, shadowRadius: 12, elevation: 8 },
  likeBtnGrad:    { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },

  toast:     { position: 'absolute', top: 100, alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.78)', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, zIndex: 999 },
  toastText: { color: '#fff', fontWeight: '600', fontFamily: F.semibold, fontSize: 14 },

  oosContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  oosHead:      { fontSize: 22, fontWeight: '700', fontFamily: F.bold, color: colors.fg1, marginBottom: 8, marginTop: 16, textAlign: 'center' },
  oosBody:      { fontSize: 14, fontFamily: F.regular, color: colors.fg3, textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  upgradeBtn:     { backgroundColor: colors.primary, borderRadius: 12, paddingHorizontal: 32, paddingVertical: 14 },
  outlineBtn:     { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.primary, marginBottom: 0 },
  upgradeBtnText: { color: '#fff', fontWeight: '700', fontFamily: F.bold, fontSize: 16 },

  modalOverlay:      { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  modalSheet:        { backgroundColor: colors.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '88%' },
  handle:            { width: 40, height: 4, borderRadius: 99, backgroundColor: colors.border, alignSelf: 'center', marginTop: 12, marginBottom: 4 },
  modalHeader:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border },
  modalHeaderSide:   { width: 60 },
  modalTitle:        { fontSize: 17, fontWeight: '700', fontFamily: F.bold, color: colors.fg1, textAlign: 'center' },
  resetLink:         { fontSize: 14, fontWeight: '600', fontFamily: F.semibold, color: colors.primary },
  modalBody:         { padding: 20, paddingBottom: 8 },

  sectionLabel:      { fontSize: 12, fontWeight: '700', fontFamily: F.bold, color: colors.fg3, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 12 },
  sectionHeader:     { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 24, marginBottom: 12 },
  diamondBadge:      { backgroundColor: '#7C3AED', borderRadius: 99, paddingHorizontal: 9, paddingVertical: 3 },
  diamondBadgeText:  { fontSize: 11, fontWeight: '700', fontFamily: F.bold, color: '#fff' },

  scopeGrid:         { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  scopeBtn:          { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 99, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.card },
  scopeBtnActive:    { backgroundColor: colors.primary, borderColor: colors.primary },
  scopeBtnText:      { fontSize: 14, fontWeight: '600', fontFamily: F.semibold, color: colors.fg2 },
  scopeBtnTextActive:{ color: '#fff' },

  inputGroup:        { borderWidth: 1.5, borderColor: colors.border, borderRadius: 16, backgroundColor: colors.card, overflow: 'hidden' },
  inputGroupLocked:  { opacity: 0.6 },
  textInput:         { paddingHorizontal: 16, paddingVertical: 13, fontSize: 15, fontFamily: F.regular, color: colors.fg1, backgroundColor: 'transparent' },
  inputDivider:      { height: 1, backgroundColor: colors.border, marginHorizontal: 16 },
  lockBanner:        { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.bg },
  lockBannerText:    { fontSize: 12, fontFamily: F.regular, color: colors.fg3, flex: 1 },

  switchRow:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 20, paddingVertical: 16, borderTopWidth: 1, borderTopColor: colors.border },
  switchLabel:       { fontSize: 15, fontWeight: '600', fontFamily: F.semibold, color: colors.fg1, marginBottom: 2 },
  switchSub:         { fontSize: 12, fontFamily: F.regular, color: colors.fg3 },

  modalFooter:       { padding: 20, paddingTop: 16, borderTopWidth: 1, borderTopColor: colors.border },
  applyBtn:          { backgroundColor: colors.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  applyBtnText:      { fontSize: 16, fontWeight: '700', fontFamily: F.bold, color: '#fff' },

  // Likes info modal
  liTierRow:       { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  liTierIcon:      { fontSize: 28 },
  liTierLabel:     { fontSize: 16, fontWeight: '700', fontFamily: F.bold },
  liTierSub:       { fontSize: 13, fontFamily: F.regular, color: colors.fg3, marginTop: 2 },

  liProgressCard:  { backgroundColor: colors.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: colors.border, marginBottom: 14 },
  liProgressTop:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  liProgressLabel: { fontSize: 13, fontFamily: F.medium, color: colors.fg2 },
  liProgressCount: { fontSize: 20, fontWeight: '700', fontFamily: F.bold },
  liTrack:         { height: 8, backgroundColor: colors.border, borderRadius: 99, overflow: 'hidden', marginBottom: 10 },
  liFill:          { height: 8, borderRadius: 99 },
  liInfiniteRow:   { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  liInfiniteText:  { fontSize: 15, fontWeight: '700', fontFamily: F.bold },
  liReset:         { fontSize: 11, fontFamily: F.regular, color: colors.fg3 },

  liUpgradeCard:   { backgroundColor: colors.primaryLight, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: `${colors.primary}30`, marginBottom: 14 },
  liUpgradeTitle:  { fontSize: 14, fontWeight: '700', fontFamily: F.bold, color: colors.primaryDark, marginBottom: 4 },
  liUpgradeSub:    { fontSize: 13, fontFamily: F.regular, color: colors.primaryDark, lineHeight: 18, opacity: 0.8 },

  liDevReset:      { alignSelf: 'center', paddingVertical: 8 },
  liDevResetText:  { fontSize: 12, fontFamily: F.regular, color: colors.fg3 },
})
