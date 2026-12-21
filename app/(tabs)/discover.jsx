import { useEffect, useState, useRef, useCallback } from 'react'
import {
  View, Text, StyleSheet, PanResponder, Animated,
  TouchableOpacity, ActivityIndicator, Dimensions, ScrollView,
  Modal, TextInput, Switch, Image,
} from 'react-native'
import { BlurView } from 'expo-blur'
import { LinearGradient } from 'expo-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useFocusEffect, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import DiamondStamp from '../../components/DiamondStamp'
import LikeIcon from '../../components/LikeIcon'
import { GhostBtn, HeartBtn } from '../../components/SwipeButtons'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { api } from '../../src/api'
import { colors, CARD_GRADIENT } from '../../src/colors'
import { F } from '../../src/fonts'

// Tiny 26x26 dot tile tinted coral (#FF7A59, matches the logo mark's base tone) on
// transparent, tiled via resizeMode="repeat" — this is the exact texture, not a stub.
const DOT_PATTERN_URI = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABoAAAAaCAYAAACpSkzOAAAAP0lEQVQ4jWNgYPjPwMDAwMDAxIAKGP5jU8DIQIIC/JqxWMKISQEjMQoY0RQwEwqDUUyGWs1E0GpiFOA1CB8AXk8XBSDgnfsAAAAASUVORK5CYII='

const SCREEN_W        = Dimensions.get('window').width
const SCREEN_H        = Dimensions.get('window').height
const SWIPE_THRESHOLD = SCREEN_W * 0.3
const SWIPE_UP_THRESH = SCREEN_H * 0.22
const TODAY = () => new Date().toISOString().slice(0, 10)

const LOCATION_SCOPES = ['everywhere', 'country', 'state', 'city']
const SCOPE_LABELS = { everywhere: 'Everywhere', country: 'My Country', state: 'My State', city: 'My City' }

// Intent glyph shown next to the name — heart (dating), people (friendship), diamond (marriage)
const INTENT = {
  dating:     { icon: 'heart',   color: '#FF7A9E' },
  friendship: { icon: 'people',  color: '#8FD8FF' },
  marriage:   { icon: 'diamond', color: '#FFD166' },
}

export default function Discover() {
  const router = useRouter()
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
  const [myProfile,   setMyProfile]   = useState(null)
  const [matchedProfile, setMatchedProfile] = useState(null)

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

  useEffect(() => { api.me().then(setMyProfile).catch(() => {}) }, [])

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
        const cardW = SCREEN_W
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
          if (res.matched) setMatchedProfile(profile)
          else showToast('Super liked! ⭐')
        } catch {}
      } else {
        try {
          const res = await api.like(profile.user_id)
          if (res.matched) setMatchedProfile(profile)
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
      <ActivityIndicator size="large" color="#fff" />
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
        <Text style={{ color: 'rgba(255,255,255,0.6)', marginTop: 16, fontSize: 13, fontFamily: F.regular }}>Reset (dev)</Text>
      </TouchableOpacity>
    </SafeAreaView>
  )

  const profile  = profiles[index]
  const intent   = INTENT[profile?.intent] || INTENT.dating
  const photoUri = profile?.photos?.[0]

  return (
    <View style={s.root}>
      {toast ? <View style={s.toast}><Text style={s.toastText}>{toast}</Text></View> : null}

      {profile ? (
        <View style={s.card}>
          {/* Dot-pattern texture — tiled 26x26 dot tile, 12% opacity over the photo */}
          <Image source={{ uri: DOT_PATTERN_URI }} style={s.dotOverlay} resizeMode="repeat" pointerEvents="none" />

          {/* Photo, or gradient placeholder — same fixed tone for every profile.
              Explicit pixel size (not %/flex) + a solid fallback backgroundColor,
              since LinearGradient nested in an Animated.View with absoluteFill
              alone was not reliably filling under the New Architecture. */}
          <Animated.View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: SCREEN_W,
              height: SCREEN_H,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: CARD_GRADIENT[1],
              transform: [{ translateX: pan.x }, { translateY: pan.y }, { rotate: tilt }],
            }}
            {...panResponder.panHandlers}
          >
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={{ width: SCREEN_W, height: SCREEN_H }} resizeMode="cover" />
            ) : (
              <>
                <LinearGradient
                  colors={CARD_GRADIENT}
                  start={{ x: 0.5, y: 0 }}
                  end={{ x: 0.5, y: 1 }}
                  style={{ position: 'absolute', top: 0, left: 0, width: SCREEN_W, height: SCREEN_H }}
                />
                <View style={s.avatarInner}>
                  <Text style={s.avatarInitial}>{(profile.name || '?')[0]}</Text>
                </View>
              </>
            )}

            {/* Swipe stamps — nested here (not as card siblings) so they travel
                with the card's pan transform instead of staying fixed in place. */}
            <Animated.View style={[s.stampTopLeft, { opacity: likeOpacity }]} pointerEvents="none">
              <LikeIcon size={90} color="#fff" style={{ shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } }} />
            </Animated.View>
            <Animated.View style={[s.stampTopRight, { opacity: passOpacity }]} pointerEvents="none">
              <Text style={s.passStampText}>×</Text>
            </Animated.View>
            {canSuperLike && (
              <Animated.View style={[s.stampBottomCenter, { opacity: superLikeOpacity }]} pointerEvents="none">
                <DiamondStamp size={90} />
              </Animated.View>
            )}
          </Animated.View>

          {/* Top scrim so header/status text stays legible */}
          <View style={s.topScrim} pointerEvents="none" />

          {/* Header — glassy, floats over the photo */}
          <SafeAreaView style={s.headerSafe} edges={['top']}>
            <View style={s.header}>
              <View style={s.logoRow}>
                <Image source={require('../../assets/logo-mark.png')} style={[s.logoImg, { tintColor: '#fff' }]} />
                <Text style={s.logo}>Matina</Text>
              </View>
              <View style={s.headerRight}>
                <TouchableOpacity onPress={() => setShowLikesInfo(true)} style={s.counterPill}>
                  <Text style={s.counter}>{counterText}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={openFilters} style={s.filterBtn}>
                  <Ionicons name="options-outline" size={16} color="#fff" />
                </TouchableOpacity>
              </View>
            </View>
            <View style={s.photoDots}>
              {[0, 1, 2].map(i => (
                <View key={i} style={[s.photoDot, i === photoIndex && s.photoDotActive]} />
              ))}
            </View>
          </SafeAreaView>

          {!!profile.is_verified && <View style={s.verifiedBadge}><Text style={s.verifiedTick}>✓</Text></View>}

          {/* Bottom overlay */}
          <View style={s.infoOverlay} pointerEvents="box-none">
            <View style={s.nameRow}>
              <Text style={s.name} numberOfLines={1}>
                {profile.name}<Text style={s.age}> {profile.age}</Text>
              </Text>
              {profile?.intent === 'dating'
                ? <LikeIcon size={18} color={intent.color} style={{ marginLeft: 8 }} />
                : <Ionicons name={intent.icon} size={18} color={intent.color} style={{ marginLeft: 8 }} />}
            </View>

            {photoIndex === 0 && profile.city ? (
              <Text style={s.location} numberOfLines={1}><Ionicons name="location" size={13} color="rgba(255,255,255,0.9)" /> {profile.city}{profile.country ? `, ${profile.country}` : ''}</Text>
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

            <View style={s.overlayButtons}>
              {canUndo && <GhostBtn icon="arrow-undo" color="#FFD08A" onPress={undo} />}
              <GhostBtn icon="close" color="#fff" size onPress={() => commitSwipe('pass')} />
              {canSuperLike && <GhostBtn size onPress={() => commitSwipe('super_like')} renderIcon={sz => <DiamondStamp size={sz} />} />}
              <HeartBtn onPress={() => commitSwipe('like')} />
            </View>
          </View>
        </View>
      ) : (
        <SafeAreaView style={s.oosContainer}>
          <Text style={{ fontSize: 44 }}>🎉</Text>
          <Text style={s.oosHead}>You've seen everyone!</Text>
          <Text style={s.oosBody}>
            {hasActiveFilters
              ? 'No more profiles match your filters. Try widening them.'
              : 'Check back later for new profiles.'}
          </Text>
          {hasActiveFilters && (
            <TouchableOpacity style={[s.upgradeBtn, s.outlineBtn]} onPress={openFilters}>
              <Text style={[s.upgradeBtnText, { color: '#fff' }]}>Change Filters</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={[s.upgradeBtn, { marginTop: 10 }]} onPress={loadProfiles}>
            <Text style={s.upgradeBtnText}>Refresh</Text>
          </TouchableOpacity>
        </SafeAreaView>
      )}

      {/* Likes info sheet — dark glass */}
      <Modal visible={showLikesInfo} animationType="slide" transparent presentationStyle="overFullScreen">
        <View style={s.sheetScrim}>
          <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => setShowLikesInfo(false)} />
          <BlurView intensity={40} tint="dark" style={[s.sheet, { maxHeight: '60%' }]}>
            <View style={s.sheetTint} />
            <View style={s.handle} />
            <View style={s.sheetHeader}>
              <View style={s.sheetHeaderSide} />
              <Text style={s.sheetTitle}>Daily Likes</Text>
              <TouchableOpacity onPress={() => setShowLikesInfo(false)} hitSlop={16} style={s.sheetHeaderSide}>
                <Ionicons name="close-circle" size={24} color="rgba(255,255,255,0.6)" />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={s.sheetBody} showsVerticalScrollIndicator={false}>
              <LikesInfoBody tier={tier} dailyCount={dailyCount} limit={limit} />
              <TouchableOpacity
                style={s.devReset}
                onPress={async () => { await AsyncStorage.removeItem('nh_daily'); setDailyCount(0); setShowLikesInfo(false) }}
              >
                <Text style={s.devResetText}>Reset counter (dev)</Text>
              </TouchableOpacity>
            </ScrollView>
          </BlurView>
        </View>
      </Modal>

      {/* Filter sheet — dark glass */}
      <Modal visible={showFilters} animationType="slide" transparent presentationStyle="overFullScreen">
        <View style={s.sheetScrim}>
          <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => setShowFilters(false)} />
          <BlurView intensity={40} tint="dark" style={s.sheet}>
            <View style={s.sheetTint} />
            <View style={s.handle} />
            <View style={s.sheetHeader}>
              <TouchableOpacity onPress={resetFilters} hitSlop={12} style={s.sheetHeaderSide}>
                <Text style={s.resetLink}>Reset</Text>
              </TouchableOpacity>
              <Text style={s.sheetTitle}>Filters</Text>
              <TouchableOpacity onPress={() => setShowFilters(false)} hitSlop={16} style={s.sheetHeaderSide}>
                <Ionicons name="close-circle" size={24} color="rgba(255,255,255,0.6)" />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={s.sheetBody} showsVerticalScrollIndicator={false}>
              <Text style={s.sectionLabel}>Show me people from</Text>
              <View style={s.scopeGrid}>
                {LOCATION_SCOPES.map(scope => (
                  <TouchableOpacity
                    key={scope}
                    style={[s.scopeBtn, draftScope === scope && s.scopeBtnActive]}
                    onPress={() => setDraftScope(scope)}
                  >
                    {draftScope === scope && (
                      <LinearGradient colors={['#E31C5F', '#8E0D22']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
                    )}
                    {draftScope === scope && <Ionicons name="checkmark-circle" size={14} color="#fff" style={{ marginRight: 4 }} />}
                    <Text style={s.scopeBtnText}>{SCOPE_LABELS[scope]}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={s.sectionHeader}>
                <Text style={[s.sectionLabel, { marginBottom: 0 }]}>Specific location</Text>
                {!canLocFilter && <View style={s.diamondBadge}><Text style={s.diamondBadgeText}>💎 Diamond only</Text></View>}
              </View>

              <View style={[s.inputGroup, !canLocFilter && s.inputGroupLocked]}>
                <TextInput
                  style={s.textInput}
                  placeholder="City  (e.g. Dallas)"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                  value={draftCity}
                  onChangeText={setDraftCity}
                  editable={canLocFilter}
                />
                <View style={s.inputDivider} />
                <TextInput
                  style={s.textInput}
                  placeholder="State / Province"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                  value={draftState}
                  onChangeText={setDraftState}
                  editable={canLocFilter}
                />
                <View style={s.inputDivider} />
                <TextInput
                  style={s.textInput}
                  placeholder="Country  (e.g. USA)"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                  value={draftCountry}
                  onChangeText={setDraftCountry}
                  editable={canLocFilter}
                />
                {!canLocFilter && (
                  <View style={s.lockBanner}>
                    <Ionicons name="lock-closed" size={14} color="rgba(255,255,255,0.5)" />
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
                  trackColor={{ false: 'rgba(255,255,255,0.18)', true: '#FF4D6D' }}
                  thumbColor="#fff"
                  disabled={!canLocFilter}
                />
              </View>
            </ScrollView>
            <View style={s.sheetFooter}>
              <TouchableOpacity onPress={applyFilters} activeOpacity={0.85}>
                <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.applyBtn}>
                  <Text style={s.applyBtnText}>Apply Filters</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </BlurView>
        </View>
      </Modal>

      <MatchModal
        myProfile={myProfile}
        profile={matchedProfile}
        onDismiss={() => setMatchedProfile(null)}
        onMessage={() => {
          const p = matchedProfile
          setMatchedProfile(null)
          router.push(`/chat?id=${p.user_id}&name=${encodeURIComponent(p.name)}&seed=${p.avatar_seed}`)
        }}
      />
    </View>
  )
}

function MatchModal({ myProfile, profile, onDismiss, onMessage }) {
  const myPhoto  = myProfile?.photos?.[0]
  const myName   = myProfile?.name || 'You'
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

function LikesInfoBody({ tier, dailyCount, limit }) {
  const tierMeta = {
    free:     { label: 'Free',     color: 'rgba(255,255,255,0.7)', icon: 'ellipse-outline', bg: 'rgba(255,255,255,0.12)' },
    gold:     { label: 'Gold',     color: '#F5C542', icon: 'medal',   bg: 'rgba(245,197,66,0.18)' },
    platinum: { label: 'Platinum', color: '#B891FF', icon: 'ribbon',  bg: 'rgba(184,145,255,0.18)' },
    diamond:  { label: 'Diamond',  color: '#7BE0EF', icon: 'diamond', bg: 'rgba(123,224,239,0.18)' },
  }
  const meta  = tierMeta[tier] || tierMeta.free
  const total = limit === Infinity ? null : limit
  const pct   = total ? Math.min(dailyCount / total, 1) : 0
  return (
    <>
      <View style={s.liTierRow}>
        <View style={[s.liTierIconWrap, { backgroundColor: meta.bg }]}><Ionicons name={meta.icon} size={22} color={meta.color} /></View>
        <View style={{ flex: 1 }}>
          <Text style={[s.liTierLabel, { color: meta.color }]}>{meta.label} Plan</Text>
          <Text style={s.liTierSub}>{total ? `${total} likes per day` : 'Unlimited likes'}</Text>
        </View>
      </View>
      <View style={s.liProgressCard}>
        <View style={s.liProgressTop}>
          <Text style={s.liProgressLabel}>Used today</Text>
          <Text style={[s.liProgressCount, { color: meta.color }]}>{dailyCount}{total ? `/${total}` : ''}</Text>
        </View>
        {total ? (
          <View style={s.liTrack}><View style={[s.liFill, { width: `${pct * 100}%`, backgroundColor: meta.color }]} /></View>
        ) : (
          <View style={s.liInfiniteRow}>
            <Ionicons name="infinite-outline" size={20} color={meta.color} />
            <Text style={[s.liInfiniteText, { color: meta.color }]}>Unlimited</Text>
          </View>
        )}
        <Text style={s.liReset}>Resets at midnight · local time</Text>
      </View>
      {tier !== 'diamond' && (
        <View style={s.liUpgradeCard}>
          <Text style={s.liUpgradeTitle}>
            {tier === 'free' ? '🚀 Get 5× more likes' : tier === 'gold' ? '✨ Get 3× more likes' : '💫 Go unlimited'}
          </Text>
          <Text style={s.liUpgradeSub}>
            {tier === 'free' ? 'Upgrade to Gold for 50 likes/day'
              : tier === 'gold' ? 'Upgrade to Platinum for 150 likes/day + Super Like'
              : 'Upgrade to Diamond for unlimited likes + all features'}
          </Text>
        </View>
      )}
    </>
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

const s = StyleSheet.create({
  root:   { flex: 1, backgroundColor: '#0D1B2A' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: '#0D1B2A' },

  card:        { flex: 1, position: 'relative', overflow: 'hidden' },
  dotOverlay:  { ...StyleSheet.absoluteFillObject, opacity: 0.12 },
  topScrim:    { position: 'absolute', top: 0, left: 0, right: 0, height: 130, backgroundColor: 'rgba(13,27,42,0.55)' },
  avatarInner:   { width: 126, height: 126, borderRadius: 63, borderWidth: 2.5, borderColor: 'rgba(255,255,255,0.55)', alignItems: 'center', justifyContent: 'center' },
  avatarInitial: { fontSize: 52, fontWeight: '800', fontFamily: F.extrabold, color: '#fff' },

  headerSafe:  { position: 'absolute', top: 0, left: 0, right: 0 },
  header:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingTop: 4 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoRow:     { flexDirection: 'row', alignItems: 'center', gap: 7 },
  logoImg:     { width: 22, height: 22 },
  logo:        { fontSize: 19, fontWeight: '800', fontFamily: F.extrabold, color: '#fff' },
  counterPill: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6 },
  counter:     { fontSize: 12, fontWeight: '700', fontFamily: F.bold, color: '#fff' },
  filterBtn:   { width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },

  photoDots:      { flexDirection: 'row', gap: 4, paddingHorizontal: 18, marginTop: 10 },
  photoDot:       { flex: 1, height: 2.5, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.32)' },
  photoDotActive: { backgroundColor: '#fff' },

  verifiedBadge: { position: 'absolute', top: 80, right: 18, width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(47,174,108,0.9)', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#fff' },
  verifiedTick:  { color: '#fff', fontWeight: '800', fontSize: 10 },

  stampTopLeft:   { position: 'absolute', top: 100, left: 20 },
  stampTopRight:  { position: 'absolute', top: 100, right: 20 },
  stampBottomCenter: { position: 'absolute', bottom: '25%', left: 0, right: 0, alignItems: 'center' },
  passStampText: { color: '#FFFFFF', fontWeight: '400', fontSize: 90, includeFontPadding: false, transform: [{ scaleY: 1.25 }], textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 16, textShadowOffset: { width: 0, height: 6 } },

  infoOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 22, paddingTop: 110, paddingBottom: 30 },
  nameRow:     { flexDirection: 'row', alignItems: 'center' },
  name:        { fontSize: 30, fontWeight: '800', fontFamily: F.extrabold, color: '#fff', letterSpacing: -0.5 },
  age:         { fontSize: 30, fontWeight: '500', fontFamily: F.medium, color: 'rgba(255,255,255,0.8)' },
  location:    { fontSize: 14, fontFamily: F.regular, color: 'rgba(255,255,255,0.9)', marginTop: 6 },
  bio:         { fontSize: 14, fontFamily: F.regular, color: 'rgba(255,255,255,0.92)', lineHeight: 20, marginTop: 6, maxWidth: 280 },
  chips:       { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  chip:        { backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 5, flexDirection: 'row', alignItems: 'center', gap: 5 },
  chipText:    { fontSize: 12, fontFamily: F.semibold, color: '#fff' },

  overlayButtons: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 16, marginTop: 22 },

  toast:     { position: 'absolute', top: 100, alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.78)', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, zIndex: 999 },
  toastText: { color: '#fff', fontWeight: '600', fontFamily: F.semibold, fontSize: 14 },

  oosContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, backgroundColor: '#0D1B2A' },
  oosHead:      { fontSize: 22, fontWeight: '700', fontFamily: F.bold, color: '#fff', marginBottom: 8, marginTop: 16, textAlign: 'center' },
  oosBody:      { fontSize: 14, fontFamily: F.regular, color: 'rgba(255,255,255,0.6)', textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  upgradeBtn:     { backgroundColor: colors.primary, borderRadius: 12, paddingHorizontal: 32, paddingVertical: 14 },
  outlineBtn:     { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: '#fff', marginBottom: 0 },
  upgradeBtnText: { color: '#fff', fontWeight: '700', fontFamily: F.bold, fontSize: 16 },

  sheetScrim:  { flex: 1, backgroundColor: 'rgba(0,0,0,0.25)', justifyContent: 'flex-end' },
  sheet:       { borderTopLeftRadius: 26, borderTopRightRadius: 26, maxHeight: '88%', overflow: 'hidden' },
  sheetTint:   { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(43,7,19,0.6)' },
  handle:      { width: 40, height: 4, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.25)', alignSelf: 'center', marginTop: 12, marginBottom: 4 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
  sheetHeaderSide: { width: 60 },
  sheetTitle:  { fontSize: 16.5, fontWeight: '700', fontFamily: F.bold, color: '#fff', textAlign: 'center' },
  resetLink:   { fontSize: 13.5, fontWeight: '600', fontFamily: F.semibold, color: '#FF9CB0' },
  sheetBody:   { padding: 20, paddingBottom: 8 },
  sheetFooter: { padding: 20, paddingTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)' },

  sectionLabel:  { fontSize: 11.5, fontWeight: '700', fontFamily: F.bold, color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 12 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 24, marginBottom: 12 },
  diamondBadge:      { backgroundColor: 'rgba(123,224,239,0.18)', borderWidth: 1, borderColor: '#7BE0EF', borderRadius: 99, paddingHorizontal: 9, paddingVertical: 3 },
  diamondBadgeText:  { fontSize: 10.5, fontWeight: '700', fontFamily: F.bold, color: '#7BE0EF' },

  scopeGrid:  { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  scopeBtn:   { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 99, borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' },
  scopeBtnActive: { borderColor: 'transparent' },
  scopeBtnText:   { fontSize: 13.5, fontWeight: '600', fontFamily: F.semibold, color: '#fff' },

  inputGroup:       { borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.06)', overflow: 'hidden' },
  inputGroupLocked: { opacity: 0.55 },
  textInput:        { paddingHorizontal: 16, paddingVertical: 13, fontSize: 14.5, fontFamily: F.regular, color: '#fff' },
  inputDivider:     { height: 1, backgroundColor: 'rgba(255,255,255,0.1)', marginHorizontal: 16 },
  lockBanner:       { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 10, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)' },
  lockBannerText:   { fontSize: 11.5, fontFamily: F.regular, color: 'rgba(255,255,255,0.5)', flex: 1 },

  switchRow:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 20, paddingVertical: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)' },
  switchLabel:{ fontSize: 14.5, fontWeight: '600', fontFamily: F.semibold, color: '#fff', marginBottom: 2 },
  switchSub:  { fontSize: 11.5, fontFamily: F.regular, color: 'rgba(255,255,255,0.5)' },

  applyBtn:      { backgroundColor: colors.primary, borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  applyBtnText:  { fontSize: 15, fontWeight: '700', fontFamily: F.bold, color: '#fff' },

  liTierRow:      { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  liTierIconWrap: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  liTierLabel: { fontSize: 16, fontWeight: '700', fontFamily: F.bold },
  liTierSub:   { fontSize: 12.5, fontFamily: F.regular, color: 'rgba(255,255,255,0.55)', marginTop: 2 },

  liProgressCard:  { backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', marginBottom: 14 },
  liProgressTop:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  liProgressLabel: { fontSize: 13, fontFamily: F.medium, color: 'rgba(255,255,255,0.7)' },
  liProgressCount: { fontSize: 19, fontWeight: '700', fontFamily: F.bold },
  liTrack:         { height: 8, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 99, overflow: 'hidden', marginBottom: 10 },
  liFill:          { height: 8, borderRadius: 99 },
  liInfiniteRow:   { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  liInfiniteText:  { fontSize: 14, fontWeight: '700', fontFamily: F.bold },
  liReset:         { fontSize: 10.5, fontFamily: F.regular, color: 'rgba(255,255,255,0.4)' },

  liUpgradeCard:  { backgroundColor: 'rgba(255,122,89,0.15)', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: 'rgba(255,122,89,0.3)', marginBottom: 14 },
  liUpgradeTitle: { fontSize: 13.5, fontWeight: '700', fontFamily: F.bold, color: '#fff', marginBottom: 4 },
  liUpgradeSub:   { fontSize: 12.5, fontFamily: F.regular, color: 'rgba(255,255,255,0.75)', lineHeight: 18 },

  devReset:     { alignSelf: 'center', paddingVertical: 8 },
  devResetText: { fontSize: 12, fontFamily: F.regular, color: 'rgba(255,255,255,0.5)' },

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
