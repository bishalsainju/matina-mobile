import { useState, useCallback, useEffect } from 'react'
import {
  View, Text, StyleSheet, TouchableOpacity,
  FlatList, ActivityIndicator, useWindowDimensions, Modal,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter, useFocusEffect } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { BlurView } from 'expo-blur'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { api } from '../../src/api'
import { CARD_GRADIENT } from '../../src/colors'
import LikeIcon from '../../components/LikeIcon'
import { GhostBtn, HeartBtn } from '../../components/SwipeButtons'
import MatchModal from '../../components/MatchModal'
import { F } from '../../src/fonts'

function LikedMeCard({ item, index, cardWidth, cardHeight, canSeeLikes, onLike, onPass, onLockedTap }) {
  const router = useRouter()
  function handleTap() {
    if (!canSeeLikes) {
      onLockedTap()
      return
    }
    router.push(`/users/${item.user_id}?fromLikedMe=true`)
  }
  return (
    <TouchableOpacity style={[s.card, { width: cardWidth, height: cardHeight }]} activeOpacity={0.9} onPress={handleTap}>
      <LinearGradient
        colors={CARD_GRADIENT}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ position: 'absolute', top: 0, left: 0, width: cardWidth, height: cardHeight, alignItems: 'center', justifyContent: 'center' }}
      >
        {canSeeLikes ? (
          <Text style={s.avatarInitial}>{(item.name || '?')[0]}</Text>
        ) : (
          <>
            <Text style={s.avatarInitial}>{(item.name || '?')[0]}</Text>
            <BlurView intensity={100} tint="dark" style={{ position: 'absolute', top: 0, left: 0, width: cardWidth, height: cardHeight }} />
          </>
        )}
      </LinearGradient>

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
            <GhostBtn icon="close" color="#fff" onPress={e => { e?.stopPropagation?.(); onPass(item) }} />
            <HeartBtn size onPress={e => { e?.stopPropagation?.(); onLike(item) }} />
          </View>
        </View>
      ) : (
        <View style={s.infoOverlay}>
          <Text style={s.realName} numberOfLines={1}>{(item.name || '?')[0]}{item.age ? `, ${item.age}` : ''}</Text>
          {item.city ? (
            <View style={s.cityRow}><Ionicons name="location" size={10} color="rgba(255,255,255,0.85)" /><Text style={s.realCity} numberOfLines={1}> {item.city}</Text></View>
          ) : null}
        </View>
      )}
    </TouchableOpacity>
  )
}

function ILikedCard({ item, index, cardWidth, cardHeight }) {
  const router = useRouter()
  return (
    <TouchableOpacity style={[s.card, { width: cardWidth, height: cardHeight }]} activeOpacity={0.9} onPress={() => router.push(`/users/${item.user_id}`)}>
      <LinearGradient
        colors={CARD_GRADIENT}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ position: 'absolute', top: 0, left: 0, width: cardWidth, height: cardHeight, alignItems: 'center', justifyContent: 'center' }}
      >
        <Text style={s.avatarInitial}>{(item.name || '?')[0]}</Text>
      </LinearGradient>
      {!!item.matched && (
        <View style={s.matchedBadge}><LikeIcon size={12} color="#fff" /></View>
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

function UpgradeModal({ visible, onClose }) {
  return (
    <Modal visible={visible} animationType="slide" transparent presentationStyle="overFullScreen">
      <View style={s.sheetScrim}>
        <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={onClose} />
        <BlurView intensity={40} tint="dark" style={s.sheet}>
          <View style={s.sheetTint} />
          <View style={s.handle} />
          <View style={s.sheetHeader}>
            <View style={s.sheetHeaderSide} />
            <Text style={s.sheetTitle}>Platinum Required</Text>
            <TouchableOpacity onPress={onClose} hitSlop={16} style={s.sheetHeaderSide}>
              <Ionicons name="close-circle" size={24} color="rgba(255,255,255,0.6)" />
            </TouchableOpacity>
          </View>
          <View style={s.sheetBody}>
            <View style={s.upgradeModalIconWrap}><Ionicons name="lock-closed" size={26} color="#fff" /></View>
            <Text style={s.upgradeModalText}>Upgrade to Platinum or Diamond to see everyone who liked you</Text>
            <TouchableOpacity activeOpacity={0.85} onPress={onClose}>
              <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.upgradeModalBtn}>
                <Ionicons name="flash" size={14} color="#fff" style={{ marginRight: 6 }} />
                <Text style={s.upgradeModalBtnText}>Upgrade</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </BlurView>
      </View>
    </Modal>
  )
}

export default function LikedMe() {
  const router = useRouter()
  const [activeTab, setActiveTab]     = useState('liked-me')
  const [likers, setLikers]           = useState([])
  const [sentLikes, setSentLikes]     = useState([])
  const [loading, setLoading]         = useState(true)
  const [loadingSent, setLoadingSent] = useState(false)
  const [tier, setTier]               = useState('free')
  const [toast, setToast]             = useState('')
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [myProfile, setMyProfile]     = useState(null)
  const [matchedProfile, setMatchedProfile] = useState(null)
  const { width } = useWindowDimensions()

  const canSeeLikes = ['platinum', 'diamond'].includes(tier)
  const GAP = 12
  const PADDING = 16
  const cardWidth  = (width - PADDING * 2 - GAP) / 2
  const cardHeight = cardWidth / 0.72

  const load = useCallback(() => {
    setLoading(true)
    api.likedMe().then(setLikers).catch(() => {}).finally(() => setLoading(false))
  }, [])

  useFocusEffect(useCallback(() => {
    load()
    AsyncStorage.getItem('nh_tier').then(v => setTier(v || 'free'))
  }, [load]))

  useEffect(() => { api.me().then(setMyProfile).catch(() => {}) }, [])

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
      if (res.matched) setMatchedProfile(item)
      else showToast(`Liked ${item.name}`)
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

    if (likers.length === 0 && !matchedProfile) return (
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
                  <TouchableOpacity activeOpacity={0.85} onPress={() => setShowUpgrade(true)}>
                    <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.upgradeBtn}>
                      <Ionicons name="flash" size={12} color="#fff" style={{ marginRight: 4 }} />
                      <Text style={s.upgradeBtnText}>Upgrade</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          }
          renderItem={({ item, index }) => (
            <LikedMeCard item={item} index={index} cardWidth={cardWidth} cardHeight={cardHeight} canSeeLikes={canSeeLikes} onLike={handleLike} onPass={handlePass} onLockedTap={() => setShowUpgrade(true)} />
          )}
        />
        <UpgradeModal visible={showUpgrade} onClose={() => setShowUpgrade(false)} />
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
        renderItem={({ item, index }) => <ILikedCard item={item} index={index} cardWidth={cardWidth} cardHeight={cardHeight} />}
      />
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  root:       { flex: 1, backgroundColor: '#0D1B2A' },
  centerFlex: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },

  toast:     { position: 'absolute', top: 80, alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.78)', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, zIndex: 999 },
  toastText: { color: '#fff', fontWeight: '600', fontSize: 14 },

  tabBar:        { flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4 },
  tabBtn:        { flex: 1, paddingVertical: 13, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)' },
  tabBtnActive:  { backgroundColor: 'rgba(255,255,255,0.14)' },
  tabBtnText:    { fontSize: 14, fontWeight: '600', fontFamily: F.semibold, color: 'rgba(255,255,255,0.5)' },
  tabBtnTextActive: { color: '#fff' },

  headerSection: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4 },

  banner:         { backgroundColor: 'rgba(255,255,255,0.05)', padding: 14, flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  bannerUnlocked: { borderColor: 'rgba(123,224,160,0.4)' },
  bannerIconWrap: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  bannerText:     { flex: 1, fontSize: 13, fontFamily: F.medium, color: 'rgba(255,255,255,0.75)' },
  upgradeBtn:     { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 7 },

  sheetScrim:  { flex: 1, backgroundColor: 'rgba(0,0,0,0.25)', justifyContent: 'flex-end' },
  sheet:       { borderTopLeftRadius: 26, borderTopRightRadius: 26, overflow: 'hidden' },
  sheetTint:   { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(43,7,19,0.6)' },
  handle:      { width: 40, height: 4, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.25)', alignSelf: 'center', marginTop: 12, marginBottom: 4 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
  sheetHeaderSide: { width: 60 },
  sheetTitle:  { fontSize: 16.5, fontWeight: '700', fontFamily: F.bold, color: '#fff', textAlign: 'center' },
  sheetBody:   { padding: 24, paddingTop: 20, alignItems: 'center' },

  upgradeModalIconWrap: { width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  upgradeModalText:     { fontSize: 14.5, fontFamily: F.medium, color: 'rgba(255,255,255,0.85)', textAlign: 'center', lineHeight: 21, marginBottom: 22 },
  upgradeModalBtn:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28, paddingVertical: 13, minWidth: 180 },
  upgradeModalBtnText:  { color: '#fff', fontSize: 15, fontWeight: '700', fontFamily: F.bold },
  upgradeBtnText: { color: '#fff', fontSize: 12, fontWeight: '700', fontFamily: F.bold },

  listContent: { paddingHorizontal: 16, paddingBottom: 100 },

  card:          { overflow: 'hidden', position: 'relative' },
  avatarInitial: { fontSize: 44, fontWeight: '800', fontFamily: F.extrabold, color: '#fff' },
  superBadge:    { position: 'absolute', top: 10, right: 10, width: 26, height: 26, backgroundColor: '#FFD166', alignItems: 'center', justifyContent: 'center', zIndex: 2 },

  infoOverlay:   { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 10, backgroundColor: 'rgba(13,27,42,0.35)' },
  realName:      { fontSize: 13, fontWeight: '700', fontFamily: F.bold, color: '#fff', marginBottom: 2 },
  cityRow:       { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  realCity:      { fontSize: 11, fontFamily: F.regular, color: 'rgba(255,255,255,0.85)' },
  matchedTagRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  matchedTag:    { fontSize: 11, fontFamily: F.bold, color: '#7BE0A0', fontWeight: '700' },
  matchedBadge:  { position: 'absolute', top: 10, right: 10, width: 26, height: 26, backgroundColor: '#FF4D6D', alignItems: 'center', justifyContent: 'center', zIndex: 2 },

  actionRow:  { flexDirection: 'row', gap: 8, justifyContent: 'center' },


  emptyIconWrap: { width: 64, height: 64, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  emptyHead:   { fontSize: 20, fontWeight: '700', fontFamily: F.bold, color: '#fff', marginBottom: 8 },
  emptyBody:   { fontSize: 14, fontFamily: F.regular, color: 'rgba(255,255,255,0.5)' },
})
