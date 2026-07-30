import { useState, useEffect } from 'react'
import {
  View, Text, StyleSheet, TouchableOpacity,
  FlatList, ActivityIndicator, useWindowDimensions,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { api } from '../../src/api'
import { colors } from '../../src/colors'

function avatarColor(seed) {
  const h = parseInt(seed) || 30
  return `hsl(${h},75%,65%)`
}

function ProfileCard({ item, cardWidth, isPremium }) {
  return (
    <View style={[s.card, { width: cardWidth }]}>
      {/* Avatar area */}
      <View style={[s.avatarArea, { backgroundColor: avatarColor(item.avatar_seed) }]}>
        {isPremium ? (
          <Text style={s.avatarInitial}>{(item.name || '?')[0]}</Text>
        ) : (
          <>
            <View style={s.blurOverlay} />
            <Text style={s.questionMark}>?</Text>
          </>
        )}

        {item.their_action === 'super_like' && (
          <View style={s.superBadge}>
            <Text style={s.superStar}>⭐</Text>
          </View>
        )}
      </View>

      {/* Info area */}
      <View style={s.infoArea}>
        {isPremium ? (
          <>
            <Text style={s.realName} numberOfLines={1}>{item.name}{item.age ? `, ${item.age}` : ''}</Text>
            <Text style={s.realCity} numberOfLines={1}>📍 {item.city || '—'}</Text>
          </>
        ) : (
          <>
            <Text style={s.blurredName}>••••••</Text>
            <Text style={s.blurredCity}>•••, •••</Text>
          </>
        )}
        <Text style={s.heartIcon}>{item.their_action === 'super_like' ? '⭐' : '❤️'}</Text>
      </View>
    </View>
  )
}

export default function LikedMe() {
  const [likers, setLikers] = useState([])
  const [loading, setLoading] = useState(true)
  const [isPremium, setIsPremium] = useState(false)
  const { width } = useWindowDimensions()

  const PADDING = 16
  const GAP = 12
  const cardWidth = (width - PADDING * 2 - GAP) / 2

  useEffect(() => {
    api.likedMe()
      .then(setLikers)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <SafeAreaView style={s.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    )
  }

  if (likers.length === 0) {
    return (
      <SafeAreaView style={s.center}>
        <Text style={s.emptyEmoji}>💛</Text>
        <Text style={s.emptyHead}>No likes yet</Text>
        <Text style={s.emptyBody}>Keep swiping to get noticed!</Text>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={s.root}>
      <FlatList
        data={likers}
        keyExtractor={item => item.user_id}
        numColumns={2}
        contentContainerStyle={s.listContent}
        columnWrapperStyle={{ gap: GAP }}
        ListHeaderComponent={
          <View style={s.headerSection}>
            {/* Title row */}
            <View style={s.titleRow}>
              <View>
                <Text style={s.title}>Liked You</Text>
                <Text style={s.subtitle}>
                  {likers.length} {likers.length === 1 ? 'person' : 'people'} liked you
                </Text>
              </View>
            </View>

            {/* Premium / Dev banner */}
            {isPremium ? (
              <View style={[s.banner, s.bannerUnlocked]}>
                <Text style={s.bannerIcon}>🔓</Text>
                <Text style={[s.bannerText, { color: colors.emerald }]}>Premium active — all profiles visible</Text>
                <TouchableOpacity style={[s.toggleBtn, { backgroundColor: '#E5E7EB' }]} onPress={() => setIsPremium(false)}>
                  <Text style={[s.toggleBtnText, { color: colors.fg2 }]}>Lock 🔒</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={s.banner}>
                <Text style={s.bannerIcon}>🔒</Text>
                <Text style={s.bannerText}>Upgrade to see who liked you</Text>
                <View style={s.bannerButtons}>
                  <TouchableOpacity style={s.upgradeBtn}>
                    <Text style={s.upgradeBtnText}>Upgrade ⚡</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={s.devBtn} onPress={() => setIsPremium(true)}>
                    <Text style={s.devBtnText}>Dev 🛠</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <ProfileCard item={item} cardWidth={cardWidth} isPremium={isPremium} />
        )}
        ItemSeparatorComponent={() => <View style={{ height: GAP }} />}
      />
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  root:           { flex: 1, backgroundColor: colors.bg },
  center:         { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: colors.bg },

  headerSection:  { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4 },
  titleRow:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  title:          { fontSize: 24, fontWeight: '800', color: colors.fg1 },
  subtitle:       { fontSize: 14, color: colors.fg3, marginTop: 3 },

  banner:         {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bannerUnlocked: { borderColor: colors.emerald },
  bannerIcon:     { fontSize: 20 },
  bannerText:     { flex: 1, fontSize: 13, color: colors.fg2, fontWeight: '500' },
  bannerButtons:  { flexDirection: 'row', gap: 6 },

  upgradeBtn:     { backgroundColor: colors.primary, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7 },
  upgradeBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  devBtn:         { backgroundColor: '#F3F4F6', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7 },
  devBtnText:     { color: colors.fg2, fontSize: 12, fontWeight: '700' },
  toggleBtn:      { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7 },
  toggleBtnText:  { fontSize: 12, fontWeight: '700' },

  listContent:    { paddingHorizontal: 16, paddingBottom: 32 },

  card:           {
    backgroundColor: colors.card,
    borderRadius: 16,
    overflow: 'hidden',
    aspectRatio: 0.75,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  avatarArea:     { flex: 6, alignItems: 'center', justifyContent: 'center' },
  blurOverlay:    { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,255,255,0.6)' },
  questionMark:   { fontSize: 38, fontWeight: '800', color: 'rgba(0,0,0,0.2)', zIndex: 1 },
  avatarInitial:  { fontSize: 44, fontWeight: '800', color: '#fff' },

  superBadge:     {
    position: 'absolute', top: 10, right: 10,
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: '#F59E0B',
    alignItems: 'center', justifyContent: 'center', zIndex: 2,
  },
  superStar:      { fontSize: 14 },

  infoArea:       { flex: 4, paddingHorizontal: 12, paddingVertical: 10, justifyContent: 'center', gap: 3 },
  blurredName:    { fontSize: 15, fontWeight: '800', color: '#D1D5DB', letterSpacing: 3 },
  blurredCity:    { fontSize: 12, color: '#E5E7EB', letterSpacing: 2 },
  realName:       { fontSize: 14, fontWeight: '800', color: colors.fg1 },
  realCity:       { fontSize: 12, color: colors.fg3 },
  heartIcon:      { fontSize: 13, marginTop: 2 },

  emptyEmoji:     { fontSize: 52, marginBottom: 16 },
  emptyHead:      { fontSize: 20, fontWeight: '700', color: colors.fg1, marginBottom: 8 },
  emptyBody:      { fontSize: 14, color: colors.fg3 },
})
