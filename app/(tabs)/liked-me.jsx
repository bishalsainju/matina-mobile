import { useState, useCallback, useEffect } from 'react'
import {
  View, Text, StyleSheet, TouchableOpacity,
  FlatList, ActivityIndicator, useWindowDimensions, Alert,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter, useFocusEffect } from 'expo-router'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { api } from '../../src/api'
import { colors } from '../../src/colors'
import { F } from '../../src/fonts'

function avatarColor(seed) {
  const h = parseInt(seed) || 30
  return `hsl(${h},75%,65%)`
}

// ─── Card for "Liked Me" tab ────────────────────────────────────────────────

function LikedMeCard({ item, cardWidth, canSeeLikes, onLike, onPass }) {
  const router = useRouter()

  function handleTap() {
    if (!canSeeLikes) {
      Alert.alert('Platinum Required', 'Upgrade to Platinum or Diamond to see who liked you!')
      return
    }
    router.push(`/users/${item.user_id}?fromLikedMe=true`)
  }

  return (
    <TouchableOpacity style={[s.card, { width: cardWidth }]} activeOpacity={0.9} onPress={handleTap}>
      <View style={[s.cardBg, { backgroundColor: avatarColor(item.avatar_seed) }]}>
        {canSeeLikes ? (
          <Text style={s.avatarInitial}>{(item.name || '?')[0]}</Text>
        ) : (
          <>
            <View style={s.blurOverlay} />
            <Text style={s.questionMark}>?</Text>
          </>
        )}
      </View>

      {item.their_action === 'super_like' && (
        <View style={s.superBadge}><Text style={s.superStar}>⭐</Text></View>
      )}

      {canSeeLikes ? (
        <View style={s.infoOverlay}>
          <Text style={s.realName} numberOfLines={1}>{item.name}{item.age ? `, ${item.age}` : ''}</Text>
          {item.city ? <Text style={s.realCity} numberOfLines={1}>📍 {item.city}</Text> : null}
          <View style={s.actionRow}>
            <TouchableOpacity style={s.passBtn} onPress={e => { e.stopPropagation?.(); onPass(item) }}>
              <Text style={s.passBtnText}>✕</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.likeBtn} onPress={e => { e.stopPropagation?.(); onLike(item) }}>
              <Text style={s.likeBtnText}>♥</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={s.lockedOverlay}>
          <Text style={s.blurredName}>••••••</Text>
          <Text style={s.blurredCity}>•••, •••</Text>
          <Text style={s.heartIcon}>{item.their_action === 'super_like' ? '⭐' : '❤️'}</Text>
        </View>
      )}
    </TouchableOpacity>
  )
}

// ─── Card for "I Liked" tab ─────────────────────────────────────────────────

function ILikedCard({ item, cardWidth }) {
  const router = useRouter()
  return (
    <TouchableOpacity
      style={[s.card, { width: cardWidth }]}
      activeOpacity={0.9}
      onPress={() => router.push(`/users/${item.user_id}`)}
    >
      <View style={[s.cardBg, { backgroundColor: avatarColor(item.avatar_seed) }]}>
        <Text style={s.avatarInitial}>{(item.name || '?')[0]}</Text>
      </View>

      {!!item.matched && (
        <View style={[s.superBadge, { backgroundColor: colors.primary }]}>
          <Text style={{ fontSize: 12 }}>💕</Text>
        </View>
      )}

      <View style={s.infoOverlay}>
        <Text style={s.realName} numberOfLines={1}>{item.name}{item.age ? `, ${item.age}` : ''}</Text>
        {item.city ? <Text style={s.realCity} numberOfLines={1}>📍 {item.city}</Text> : null}
        {!!item.matched && (
          <Text style={s.matchedTag}>Matched ✓</Text>
        )}
      </View>
    </TouchableOpacity>
  )
}

// ─── Main screen ─────────────────────────────────────────────────────────────

export default function LikedMe() {
  const [activeTab, setActiveTab]   = useState('liked-me')
  const [likers, setLikers]         = useState([])
  const [sentLikes, setSentLikes]   = useState([])
  const [loading, setLoading]       = useState(true)
  const [loadingSent, setLoadingSent] = useState(false)
  const [tier, setTier]             = useState('free')
  const [toast, setToast]           = useState('')
  const { width } = useWindowDimensions()

  const canSeeLikes = ['platinum', 'diamond'].includes(tier)
  const GAP = 12
  const PADDING = 16
  const cardWidth = (width - PADDING * 2 - GAP) / 2

  const load = useCallback(() => {
    setLoading(true)
    api.likedMe()
      .then(setLikers)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  useFocusEffect(useCallback(() => {
    load()
    AsyncStorage.getItem('nh_tier').then(v => setTier(v || 'free'))
  }, [load]))

  useEffect(() => {
    if (activeTab === 'i-liked') {
      setLoadingSent(true)
      api.iLiked()
        .then(setSentLikes)
        .catch(() => setSentLikes([]))
        .finally(() => setLoadingSent(false))
    }
  }, [activeTab])

  function showToast(msg) {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  async function handleLike(item) {
    setLikers(prev => prev.filter(l => l.user_id !== item.user_id))
    try {
      const res = await api.like(item.user_id)
      if (res.matched) showToast(`It's a match with ${item.name}! 💕`)
      else showToast(`Liked ${item.name} ♥`)
    } catch {
      setLikers(prev => [...prev, item])
    }
  }

  async function handlePass(item) {
    setLikers(prev => prev.filter(l => l.user_id !== item.user_id))
    try { await api.pass(item.user_id) } catch {
      setLikers(prev => [...prev, item])
    }
  }

  const TIER_LABEL = { gold: 'Gold', platinum: 'Platinum', diamond: 'Diamond' }

  // ─── Shared tab bar ───────────────────────────────────────────────────────

  const TabBar = (
    <View style={s.tabBar}>
      <TouchableOpacity
        style={[s.tabBtn, activeTab === 'liked-me' && s.tabBtnActive]}
        onPress={() => setActiveTab('liked-me')}
      >
        <Text style={[s.tabBtnText, activeTab === 'liked-me' && s.tabBtnTextActive]}>
          Liked Me {likers.length > 0 ? `(${likers.length})` : ''}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[s.tabBtn, activeTab === 'i-liked' && s.tabBtnActive]}
        onPress={() => setActiveTab('i-liked')}
      >
        <Text style={[s.tabBtnText, activeTab === 'i-liked' && s.tabBtnTextActive]}>
          Likes Sent{sentLikes.length > 0 ? ` (${sentLikes.length})` : ''}
        </Text>
      </TouchableOpacity>
    </View>
  )

  // ─── "Liked Me" tab ───────────────────────────────────────────────────────

  if (activeTab === 'liked-me') {
    if (loading) return (
      <SafeAreaView style={s.root}>
        {TabBar}
        <View style={s.centerFlex}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    )

    if (likers.length === 0) return (
      <SafeAreaView style={s.root}>
        {TabBar}
        <View style={s.centerFlex}>
          <Text style={s.emptyEmoji}>💛</Text>
          <Text style={s.emptyHead}>No likes yet</Text>
          <Text style={s.emptyBody}>Keep swiping to get noticed!</Text>
        </View>
      </SafeAreaView>
    )

    return (
      <SafeAreaView style={s.root}>
        {toast ? <View style={s.toast}><Text style={s.toastText}>{toast}</Text></View> : null}
        {TabBar}
        <FlatList
          data={likers}
          keyExtractor={item => item.user_id}
          numColumns={2}
          contentContainerStyle={s.listContent}
          columnWrapperStyle={{ gap: GAP }}
          ItemSeparatorComponent={() => <View style={{ height: GAP }} />}
          ListHeaderComponent={
            <View style={s.headerSection}>
              {canSeeLikes ? (
                <View style={[s.banner, s.bannerUnlocked]}>
                  <Text style={s.bannerIcon}>🔓</Text>
                  <Text style={[s.bannerText, { color: colors.emerald }]}>
                    {TIER_LABEL[tier] || 'Premium'} active — all profiles visible
                  </Text>
                </View>
              ) : (
                <View style={s.banner}>
                  <Text style={s.bannerIcon}>🔒</Text>
                  <Text style={s.bannerText}>Upgrade to Platinum or Diamond to see who liked you</Text>
                  <TouchableOpacity style={s.upgradeBtn}>
                    <Text style={s.upgradeBtnText}>Upgrade ⚡</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          }
          renderItem={({ item }) => (
            <LikedMeCard
              item={item}
              cardWidth={cardWidth}
              canSeeLikes={canSeeLikes}
              onLike={handleLike}
              onPass={handlePass}
            />
          )}
        />
      </SafeAreaView>
    )
  }

  // ─── "I Liked" tab ────────────────────────────────────────────────────────

  if (loadingSent) return (
    <SafeAreaView style={s.root}>
      {TabBar}
      <View style={s.centerFlex}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    </SafeAreaView>
  )

  if (sentLikes.length === 0) return (
    <SafeAreaView style={s.root}>
      {TabBar}
      <View style={s.centerFlex}>
        <Text style={s.emptyEmoji}>💌</Text>
        <Text style={s.emptyHead}>No sent likes yet</Text>
        <Text style={s.emptyBody}>Start swiping to see your likes here.</Text>
      </View>
    </SafeAreaView>
  )

  return (
    <SafeAreaView style={s.root}>
      {toast ? <View style={s.toast}><Text style={s.toastText}>{toast}</Text></View> : null}
      {TabBar}
      <FlatList
        data={sentLikes}
        keyExtractor={item => item.user_id}
        numColumns={2}
        contentContainerStyle={s.listContent}
        columnWrapperStyle={{ gap: GAP }}
        ItemSeparatorComponent={() => <View style={{ height: GAP }} />}
        ListHeaderComponent={
          <View style={s.headerSection} />
        }
        renderItem={({ item }) => (
          <ILikedCard item={item} cardWidth={cardWidth} />
        )}
      />
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  root:       { flex: 1, backgroundColor: colors.bg },
  centerFlex: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },

  toast:     { position: 'absolute', top: 80, alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.78)', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, zIndex: 999 },
  toastText: { color: '#fff', fontWeight: '600', fontSize: 14 },

  // Tab bar
  tabBar:        { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.card },
  tabBtn:        { flex: 1, paddingVertical: 13, alignItems: 'center' },
  tabBtnActive:  { borderBottomWidth: 2.5, borderBottomColor: colors.primary },
  tabBtnText:    { fontSize: 14, fontWeight: '600', fontFamily: F.semibold, color: colors.fg3 },
  tabBtnTextActive: { color: colors.primary },

  headerSection: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4 },
  subtitle:      { fontSize: 13, fontFamily: F.regular, color: colors.fg3, marginBottom: 12 },

  banner:         { backgroundColor: colors.card, borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16, borderWidth: 1, borderColor: colors.border },
  bannerUnlocked: { borderColor: colors.emerald },
  bannerIcon:     { fontSize: 20 },
  bannerText:     { flex: 1, fontSize: 13, fontFamily: F.medium, color: colors.fg2 },
  upgradeBtn:     { backgroundColor: colors.primary, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7 },
  upgradeBtnText: { color: '#fff', fontSize: 12, fontWeight: '700', fontFamily: F.bold },

  listContent: { paddingHorizontal: 16, paddingBottom: 32 },

  card:          { borderRadius: 16, overflow: 'hidden', aspectRatio: 0.72, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 },
  cardBg:        { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  blurOverlay:   { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,255,255,0.62)' },
  questionMark:  { fontSize: 38, fontWeight: '800', color: 'rgba(0,0,0,0.18)' },
  avatarInitial: { fontSize: 44, fontWeight: '800', color: '#fff', textShadowColor: 'rgba(0,0,0,0.3)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 },
  superBadge:    { position: 'absolute', top: 10, right: 10, width: 28, height: 28, borderRadius: 14, backgroundColor: '#F59E0B', alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  superStar:     { fontSize: 14 },

  infoOverlay:   { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 10 },
  realName:      { fontSize: 13, fontWeight: '700', fontFamily: F.bold, color: '#fff', textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3, marginBottom: 2 },
  realCity:      { fontSize: 11, fontFamily: F.regular, color: 'rgba(255,255,255,0.88)', marginBottom: 8, textShadowColor: 'rgba(0,0,0,0.4)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2 },
  matchedTag:    { fontSize: 11, fontFamily: F.bold, color: '#fff', fontWeight: '700', marginTop: 2 },

  actionRow:   { flexDirection: 'row', gap: 8 },
  passBtn:     { flex: 1, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.45)' },
  passBtnText: { color: '#EF4444', fontWeight: '800', fontSize: 16 },
  likeBtn:     { flex: 1, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary },
  likeBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },

  lockedOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 10 },
  blurredName:   { fontSize: 15, fontWeight: '800', color: '#D1D5DB', letterSpacing: 3 },
  blurredCity:   { fontSize: 12, color: '#E5E7EB', letterSpacing: 2 },
  heartIcon:     { fontSize: 13, marginTop: 2 },

  emptyEmoji:  { fontSize: 52, marginBottom: 16 },
  emptyHead:   { fontSize: 20, fontWeight: '700', fontFamily: F.bold, color: colors.fg1, marginBottom: 8 },
  emptyBody:   { fontSize: 14, fontFamily: F.regular, color: colors.fg3 },
})
