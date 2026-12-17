import { useState, useCallback, useEffect } from 'react'
import {
  View, Text, StyleSheet, TouchableOpacity,
  FlatList, ActivityIndicator, useWindowDimensions, Alert,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter, useFocusEffect } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { BlurView } from 'expo-blur'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { api } from '../../src/api'
import { F } from '../../src/fonts'

const TONES = ['#FF7A59', '#FF4D6D', '#E8395A', '#C22A48', '#FF9C7A', '#D6425B']
function cardTone(i) { return TONES[i % TONES.length] }

function LikedMeCard({ item, index, cardWidth, canSeeLikes, onLike, onPass }) {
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
      <View style={[s.cardBg, { backgroundColor: cardTone(index) }]}>
        {canSeeLikes ? (
          <Text style={s.avatarInitial}>{(item.name || '?')[0]}</Text>
        ) : (
          <>
            <Text style={[s.avatarInitial, { opacity: 0.5 }]}>{(item.name || '?')[0]}</Text>
            {/* Real blur — BlurView over the tinted card, not just a dim overlay */}
            <BlurView intensity={55} tint="dark" style={StyleSheet.absoluteFillObject} />
            <View style={s.lockedFill}><Ionicons name="lock-closed" size={26} color="rgba(255,255,255,0.7)" /></View>
          </>
        )}
      </View>

      {item.their_action === 'super_like' && (
        <View style={s.superBadge}><Ionicons name="star" size={13} color="#0D1B2A" /></View>
      )}

      {canSeeLikes ? (
        <View style={s.infoOverlay}>
          <Text style={s.realName} numberOfLines={1}>{item.name}{item.age ? `, ${item.age}` : ''}</Text>
          {item.city ? (
            <View style={s.cityRow}><Ionicons name="location" size={10} color="rgba(255,255,255,0.85)" /><Text style={s.realCity} numberOfLines={1}> {item.city}</Text></View>
          ) : null}
          <View style={s.actionRow}>
            <TouchableOpacity onPress={e => { e.stopPropagation?.(); onPass(item) }} activeOpacity={0.8}>
              <BlurView intensity={40} tint="dark" style={s.glassBtn}><Ionicons name="close" size={16} color="#fff" /></BlurView>
            </TouchableOpacity>
            <TouchableOpacity onPress={e => { e.stopPropagation?.(); onLike(item) }} activeOpacity={0.8}>
              <LinearGradient colors={['#FF7A59', '#FF4D6D']} style={s.glassBtn}><Ionicons name="heart" size={16} color="#fff" /></LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={s.infoOverlay}>
          <Text style={s.blurredName}>••••••</Text>
          <View style={s.cityRow}><Ionicons name={item.their_action === 'super_like' ? 'star' : 'heart'} size={11} color="rgba(255,255,255,0.6)" /><Text style={s.blurredCity}> •••, •••</Text></View>
        </View>
      )}
    </TouchableOpacity>
  )
}

function ILikedCard({ item, index, cardWidth }) {
  const router = useRouter()
  return (
    <TouchableOpacity style={[s.card, { width: cardWidth }]} activeOpacity={0.9} onPress={() => router.push(`/users/${item.user_id}`)}>
      <View style={[s.cardBg, { backgroundColor: cardTone(index + 3) }]}>
        <Text style={s.avatarInitial}>{(item.name || '?')[0]}</Text>
      </View>
      {!!item.matched && (
        <View style={s.matchedBadge}><Ionicons name="heart" size={12} color="#fff" /></View>
      )}
      <View style={s.infoOverlay}>
        <Text style={s.realName} numberOfLines={1}>{item.name}{item.age ? `, ${item.age}` : ''}</Text>
        {item.city ? (
          <View style={s.cityRow}><Ionicons name="location" size={10} color="rgba(255,255,255,0.85)" /><Text style={s.realCity} numberOfLines={1}> {item.city}</Text></View>
        ) : null}
        {!!item.matched && (
          <View style={s.matchedTagRow}><Ionicons name="checkmark-circle" size={12} color="#7BE0A0" /><Text style={s.matchedTag}> Matched</Text></View>
        )}
      </View>
    </TouchableOpacity>
  )
}

export default function LikedMe() {
  const [activeTab, setActiveTab]     = useState('liked-me')
  const [likers, setLikers]           = useState([])
  const [sentLikes, setSentLikes]     = useState([])
  const [loading, setLoading]         = useState(true)
  const [loadingSent, setLoadingSent] = useState(false)
  const [tier, setTier]               = useState('free')
  const [toast, setToast]             = useState('')
  const { width } = useWindowDimensions()

  const canSeeLikes = ['platinum', 'diamond'].includes(tier)
  const GAP = 12
  const PADDING = 16
  const cardWidth = (width - PADDING * 2 - GAP) / 2

  const load = useCallback(() => {
    setLoading(true)
    api.likedMe().then(setLikers).catch(() => {}).finally(() => setLoading(false))
  }, [])

  useFocusEffect(useCallback(() => {
    load()
    AsyncStorage.getItem('nh_tier').then(v => setTier(v || 'free'))
  }, [load]))

  useEffect(() => {
    if (activeTab === 'i-liked') {
      setLoadingSent(true)
      api.iLiked().then(setSentLikes).catch(() => setSentLikes([])).finally(() => setLoadingSent(false))
    }
  }, [activeTab])

  function showToast(msg) { setToast(msg); setTimeout(() => setToast(''), 2500) }

  async function handleLike(item) {
    setLikers(prev => prev.filter(l => l.user_id !== item.user_id))
    try {
      const res = await api.like(item.user_id)
      showToast(res.matched ? `It's a match with ${item.name}!` : `Liked ${item.name}`)
    } catch { setLikers(prev => [...prev, item]) }
  }
  async function handlePass(item) {
    setLikers(prev => prev.filter(l => l.user_id !== item.user_id))
    try { await api.pass(item.user_id) } catch { setLikers(prev => [...prev, item]) }
  }

  const TIER_LABEL = { gold: 'Gold', platinum: 'Platinum', diamond: 'Diamond' }

  const TabBar = (
    <View style={s.tabBar}>
      <TouchableOpacity style={[s.tabBtn, activeTab === 'liked-me' && s.tabBtnActive]} onPress={() => setActiveTab('liked-me')}>
        <Text style={[s.tabBtnText, activeTab === 'liked-me' && s.tabBtnTextActive]}>Liked Me {likers.length > 0 ? `(${likers.length})` : ''}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[s.tabBtn, activeTab === 'i-liked' && s.tabBtnActive]} onPress={() => setActiveTab('i-liked')}>
        <Text style={[s.tabBtnText, activeTab === 'i-liked' && s.tabBtnTextActive]}>Likes Sent{sentLikes.length > 0 ? ` (${sentLikes.length})` : ''}</Text>
      </TouchableOpacity>
    </View>
  )

  if (activeTab === 'liked-me') {
    if (loading) return <SafeAreaView style={s.root}>{TabBar}<View style={s.centerFlex}><ActivityIndicator size="large" color="#fff" /></View></SafeAreaView>

    if (likers.length === 0) return (
      <SafeAreaView style={s.root}>
        {TabBar}
        <View style={s.centerFlex}>
          <View style={s.emptyIconWrap}><Ionicons name="heart-outline" size={28} color="#FF7A9E" /></View>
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
                  <View style={[s.bannerIconWrap, { backgroundColor: 'rgba(123,224,160,0.22)' }]}><Ionicons name="lock-open" size={18} color="#7BE0A0" /></View>
                  <Text style={[s.bannerText, { color: '#7BE0A0', fontWeight: '700' }]}>{TIER_LABEL[tier] || 'Premium'} active — all profiles visible</Text>
                </View>
              ) : (
                <View style={s.banner}>
                  <Ionicons name="lock-closed" size={18} color="rgba(255,255,255,0.6)" />
                  <Text style={s.bannerText}>Upgrade to Platinum or Diamond to see who liked you</Text>
                  <TouchableOpacity activeOpacity={0.85}>
                    <LinearGradient colors={['#FF7A59', '#FF4D6D']} style={s.upgradeBtn}>
                      <Ionicons name="flash" size={12} color="#fff" style={{ marginRight: 4 }} />
                      <Text style={s.upgradeBtnText}>Upgrade</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          }
          renderItem={({ item, index }) => (
            <LikedMeCard item={item} index={index} cardWidth={cardWidth} canSeeLikes={canSeeLikes} onLike={handleLike} onPass={handlePass} />
          )}
        />
      </SafeAreaView>
    )
  }

  if (loadingSent) return <SafeAreaView style={s.root}>{TabBar}<View style={s.centerFlex}><ActivityIndicator size="large" color="#fff" /></View></SafeAreaView>

  if (sentLikes.length === 0) return (
    <SafeAreaView style={s.root}>
      {TabBar}
      <View style={s.centerFlex}>
        <View style={s.emptyIconWrap}><Ionicons name="paper-plane-outline" size={26} color="#FF7A9E" /></View>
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
        ListHeaderComponent={<View style={s.headerSection} />}
        renderItem={({ item, index }) => <ILikedCard item={item} index={index} cardWidth={cardWidth} />}
      />
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  root:       { flex: 1, backgroundColor: '#0D1B2A' },
  centerFlex: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },

  toast:     { position: 'absolute', top: 80, alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.78)', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, zIndex: 999 },
  toastText: { color: '#fff', fontWeight: '600', fontSize: 14 },

  tabBar:        { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)', backgroundColor: 'rgba(255,255,255,0.03)' },
  tabBtn:        { flex: 1, paddingVertical: 13, alignItems: 'center' },
  tabBtnActive:  { borderBottomWidth: 2.5, borderBottomColor: '#FF7A9E' },
  tabBtnText:    { fontSize: 14, fontWeight: '600', fontFamily: F.semibold, color: 'rgba(255,255,255,0.5)' },
  tabBtnTextActive: { color: '#FF7A9E' },

  headerSection: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4 },

  banner:         { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  bannerUnlocked: { borderColor: 'rgba(123,224,160,0.4)' },
  bannerIconWrap: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  bannerText:     { flex: 1, fontSize: 13, fontFamily: F.medium, color: 'rgba(255,255,255,0.75)' },
  upgradeBtn:     { flexDirection: 'row', alignItems: 'center', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7 },
  upgradeBtnText: { color: '#fff', fontSize: 12, fontWeight: '700', fontFamily: F.bold },

  listContent: { paddingHorizontal: 16, paddingBottom: 100 },

  card:          { borderRadius: 16, overflow: 'hidden', aspectRatio: 0.72 },
  cardBg:        { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  lockedFill:    { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.25)' },
  avatarInitial: { fontSize: 44, fontWeight: '800', fontFamily: F.extrabold, color: '#fff' },
  superBadge:    { position: 'absolute', top: 10, right: 10, width: 26, height: 26, borderRadius: 13, backgroundColor: '#FFD166', alignItems: 'center', justifyContent: 'center', zIndex: 2 },

  infoOverlay:   { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 10, backgroundColor: 'rgba(13,27,42,0.35)' },
  realName:      { fontSize: 13, fontWeight: '700', fontFamily: F.bold, color: '#fff', marginBottom: 2 },
  cityRow:       { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  realCity:      { fontSize: 11, fontFamily: F.regular, color: 'rgba(255,255,255,0.85)' },
  matchedTagRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  matchedTag:    { fontSize: 11, fontFamily: F.bold, color: '#7BE0A0', fontWeight: '700' },
  matchedBadge:  { position: 'absolute', top: 10, right: 10, width: 26, height: 26, borderRadius: 13, backgroundColor: '#FF4D6D', alignItems: 'center', justifyContent: 'center', zIndex: 2 },

  actionRow:  { flexDirection: 'row', gap: 8 },
  glassBtn:   { flex: 1, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },

  blurredName: { fontSize: 15, fontWeight: '800', color: 'rgba(255,255,255,0.5)', letterSpacing: 3 },
  blurredCity: { fontSize: 12, color: 'rgba(255,255,255,0.4)', letterSpacing: 2 },

  emptyIconWrap: { width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  emptyHead:   { fontSize: 20, fontWeight: '700', fontFamily: F.bold, color: '#fff', marginBottom: 8 },
  emptyBody:   { fontSize: 14, fontFamily: F.regular, color: 'rgba(255,255,255,0.5)' },
})
