import { useState, useEffect } from 'react'
import {
  View, Text, StyleSheet, TouchableOpacity,
  FlatList, ActivityIndicator, Alert, useWindowDimensions,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { api } from '../../src/api'
import { colors } from '../../src/colors'

function avatarGradient(seed) {
  const h = parseInt(seed) || 30
  return `hsl(${h},80%,75%)`
}

function ProfileCard({ item, cardWidth }) {
  return (
    <TouchableOpacity
      style={[s.card, { width: cardWidth }]}
      activeOpacity={0.85}
      onPress={() => Alert.alert('Premium Required', 'Upgrade to Premium to see who liked you!')}
    >
      {/* Avatar area — top 60% */}
      <View style={[s.avatarArea, { backgroundColor: avatarGradient(item.avatar_seed) }]}>
        {/* Blur overlay */}
        <View style={s.blurOverlay} />
        <Text style={s.questionMark}>?</Text>

        {/* Super-like badge */}
        {item.their_action === 'super_like' && (
          <View style={s.superBadge}>
            <Text style={s.superStar}>⭐</Text>
          </View>
        )}
      </View>

      {/* Info area — bottom 40% */}
      <View style={s.infoArea}>
        <Text style={s.blurredName}>••••••</Text>
        <Text style={s.blurredCity}>•••, •••</Text>
        <Text style={s.heartIcon}>❤️</Text>
      </View>
    </TouchableOpacity>
  )
}

export default function LikedMe() {
  const [likers, setLikers] = useState([])
  const [loading, setLoading] = useState(true)
  const { width } = useWindowDimensions()

  const PADDING = 16
  const GAP = 12
  const NUM_COLS = 2
  const cardWidth = (width - PADDING * 2 - GAP * (NUM_COLS - 1)) / NUM_COLS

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
        keyExtractor={item => String(item.user_id)}
        numColumns={NUM_COLS}
        contentContainerStyle={s.listContent}
        columnWrapperStyle={s.columnWrapper}
        ListHeaderComponent={
          <>
            {/* Header */}
            <View style={s.header}>
              <Text style={s.title}>Liked You</Text>
              <Text style={s.subtitle}>
                {likers.length} {likers.length === 1 ? 'person' : 'people'} liked you
              </Text>
            </View>

            {/* Premium banner */}
            <TouchableOpacity
              style={s.premiumBanner}
              activeOpacity={0.85}
              onPress={() => Alert.alert('Premium Required', 'Upgrade to Premium to see who liked you!')}
            >
              <Text style={s.lockIcon}>🔒</Text>
              <Text style={s.premiumText}>Upgrade to Premium to see who liked you</Text>
              <TouchableOpacity
                style={s.upgradeBtn}
                onPress={() => Alert.alert('Premium Required', 'Upgrade to Premium to see who liked you!')}
              >
                <Text style={s.upgradeBtnText}>Upgrade ⚡</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          </>
        }
        renderItem={({ item }) => (
          <ProfileCard item={item} cardWidth={cardWidth} />
        )}
      />
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  root:           { flex: 1, backgroundColor: colors.bg },
  center:         { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: colors.bg },

  // Header
  header:         { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  title:          { fontSize: 24, fontWeight: '800', color: colors.fg1 },
  subtitle:       { fontSize: 14, color: colors.fg3, marginTop: 4 },

  // Premium banner
  premiumBanner:  {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  lockIcon:       { fontSize: 22 },
  premiumText:    { flex: 1, fontSize: 13, color: colors.fg2, fontWeight: '500' },
  upgradeBtn:     {
    backgroundColor: colors.primary,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  upgradeBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },

  // Grid list
  listContent:    { padding: 16, gap: 12 },
  columnWrapper:  { gap: 12 },

  // Profile card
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

  // Avatar area (top 60%)
  avatarArea:     {
    flex: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blurOverlay:    {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.55)',
  },
  questionMark:   { fontSize: 40, fontWeight: '800', color: 'rgba(0,0,0,0.25)', zIndex: 1 },

  // Super-like badge
  superBadge:     {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  superStar:      { fontSize: 14 },

  // Info area (bottom 40%)
  infoArea:       {
    flex: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: 'center',
    gap: 4,
  },
  blurredName:    { fontSize: 16, fontWeight: '800', color: colors.fg1, letterSpacing: 2 },
  blurredCity:    { fontSize: 12, color: colors.fg3, letterSpacing: 1 },
  heartIcon:      { fontSize: 14, marginTop: 2 },

  // Empty state
  emptyEmoji:     { fontSize: 52, marginBottom: 16 },
  emptyHead:      { fontSize: 20, fontWeight: '700', color: colors.fg1, marginBottom: 8 },
  emptyBody:      { fontSize: 14, color: colors.fg3 },
})
