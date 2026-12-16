import { useState, useCallback } from 'react'
import { useFocusEffect, useRouter } from 'expo-router'
import {
  View, Text, StyleSheet, FlatList, ScrollView,
  TouchableOpacity, ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { api } from '../../src/api'
import { colors, CARD_GRADIENT } from '../../src/colors'
import { F } from '../../src/fonts'

function timeAgo(ts) {
  if (!ts) return ''
  const diff = Date.now() / 1000 - ts
  if (diff < 60)    return 'now'
  if (diff < 3600)  return `${Math.floor(diff / 60)}m`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`
  return `${Math.floor(diff / 86400)}d`
}

export default function Matches() {
  const router = useRouter()
  const [matches,  setMatches]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [seenMap,  setSeenMap]  = useState({})

  const load = useCallback(() => {
    setLoading(true)
    api.matches()
      .then(setMatches)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  useFocusEffect(useCallback(() => {
    load()
    AsyncStorage.getAllKeys().then(keys => {
      const seenKeys = keys.filter(k => k.startsWith('nh_seen_'))
      AsyncStorage.multiGet(seenKeys).then(pairs => {
        const map = {}
        pairs.forEach(([key, val]) => { map[key.replace('nh_seen_', '')] = Number(val) })
        setSeenMap(map)
      })
    })
  }, [load]))

  if (loading) return (
    <SafeAreaView style={s.center}>
      <ActivityIndicator size="large" color={colors.primary} />
    </SafeAreaView>
  )

  if (matches.length === 0) return (
    <SafeAreaView style={s.center}>
      <View style={s.emptyCard}>
        <Text style={s.emptyEmoji}>💕</Text>
        <Text style={s.emptyHead}>No matches yet</Text>
        <Text style={s.emptyBody}>Keep swiping — your first match is close!</Text>
      </View>
    </SafeAreaView>
  )

  const newMatches    = matches.filter(m => !m.last_message)
  const conversations = matches.filter(m =>  m.last_message)

  return (
    <SafeAreaView style={s.root}>
      <FlatList
        data={conversations}
        keyExtractor={m => m.user_id}
        contentContainerStyle={s.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {/* New Matches */}
            {newMatches.length > 0 && (
              <View style={s.newSection}>
                <Text style={s.sectionLabel}>New Matches</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={s.newRow}
                >
                  {newMatches.map(m => (
                    <TouchableOpacity
                      key={m.user_id}
                      style={s.newCard}
                      activeOpacity={0.85}
                      onPress={() => router.push(`/users/${m.user_id}`)}
                    >
                      <LinearGradient colors={CARD_GRADIENT} style={StyleSheet.absoluteFill} />
                      <Text style={s.newAvatarInitial}>{(m.name || '?')[0]}</Text>
                      <View style={s.newCardOverlay}>
                        <Text style={s.newName} numberOfLines={1}>{m.name.split(' ')[0]}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Messages label */}
            {conversations.length > 0 && (
              <Text style={s.sectionLabel}>Messages</Text>
            )}
          </>
        }
        renderItem={({ item }) => {
          const lastSeenMs = seenMap[item.user_id] ?? 0
          const lastMsgMs  = item.last_message_at ? item.last_message_at * 1000 : 0
          const isUnread   = lastMsgMs > lastSeenMs
          return (
            <TouchableOpacity
              style={s.row}
              activeOpacity={0.7}
              onPress={() => router.push(`/chat?id=${item.user_id}&name=${encodeURIComponent(item.name)}&seed=${item.avatar_seed}`)}
            >
              <LinearGradient colors={CARD_GRADIENT} style={s.avatar}>
                <Text style={s.avatarInitial}>{(item.name || '?')[0]}</Text>
              </LinearGradient>
              <View style={s.rowInfo}>
                <View style={s.rowTop}>
                  <Text style={[s.rowName, isUnread && s.rowNameUnread]} numberOfLines={1}>
                    {item.name}{item.age ? `, ${item.age}` : ''}
                  </Text>
                  <Text style={[s.time, isUnread && s.timeUnread]}>{timeAgo(item.last_message_at)}</Text>
                </View>
                <Text style={[s.lastMsg, isUnread && s.lastMsgUnread]} numberOfLines={1}>{item.last_message}</Text>
              </View>
              {isUnread
                ? <View style={s.unreadDot} />
                : <Ionicons name="chevron-forward" size={16} color={colors.fg3} style={{ marginLeft: 6 }} />
              }
            </TouchableOpacity>
          )
        }}
        ItemSeparatorComponent={() => <View style={s.separator} />}
        ListEmptyComponent={
          conversations.length === 0 && newMatches.length > 0 ? (
            <View style={s.noConvos}>
              <Text style={s.noConvosEmoji}>👋</Text>
              <Text style={s.noConvosText}>Say hello to your matches!</Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  root:   { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: colors.bg },

  // Empty state
  emptyCard: { backgroundColor: colors.card, borderRadius: 20, padding: 32, alignItems: 'center', borderWidth: 1, borderColor: colors.border, width: '100%' },
  emptyEmoji:{ fontSize: 52, marginBottom: 14 },
  emptyHead: { fontSize: 20, fontWeight: '700', fontFamily: F.bold, color: colors.fg1, marginBottom: 6 },
  emptyBody: { fontSize: 14, fontFamily: F.regular, color: colors.fg3, textAlign: 'center', lineHeight: 20 },

  // Header
  header:     { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 12, gap: 10 },
  title:      { fontSize: 26, fontWeight: '800', fontFamily: F.extrabold, color: colors.fg1, flex: 1 },
  countBadge: { backgroundColor: colors.primary, borderRadius: 99, paddingHorizontal: 9, paddingVertical: 3, minWidth: 26, alignItems: 'center' },
  countText:  { fontSize: 12, fontWeight: '700', fontFamily: F.bold, color: '#fff' },

  // Section label
  sectionLabel: { fontSize: 11, fontWeight: '700', fontFamily: F.bold, color: colors.primary, textTransform: 'uppercase', letterSpacing: 0.8, paddingHorizontal: 20, marginBottom: 12 },

  // New matches
  newSection:      { marginBottom: 20 },
  newRow:          { paddingHorizontal: 16, gap: 10 },
  newCard:         { width: 100, height: 138, borderRadius: 14, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 8, elevation: 4 },
  newAvatarInitial:{ fontSize: 38, fontWeight: '800', fontFamily: F.extrabold, color: '#fff' },
  newCardOverlay:  { position: 'absolute', bottom: 0, left: 0, right: 0, paddingVertical: 7, paddingHorizontal: 6, backgroundColor: 'rgba(0,0,0,0.38)' },
  newName:         { fontSize: 12, fontWeight: '700', fontFamily: F.bold, color: '#fff', textAlign: 'center' },

  // Conversation list
  listContent: { paddingBottom: 32 },
  row:         { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 13, backgroundColor: colors.bg },
  avatar:      { width: 56, height: 56, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  avatarInitial: { fontSize: 22, fontWeight: '700', fontFamily: F.bold, color: '#fff' },
  rowInfo:     { flex: 1, minWidth: 0 },
  rowTop:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 },
  rowName:        { fontSize: 15, fontWeight: '600', fontFamily: F.semibold, color: colors.fg1, flex: 1, marginRight: 8 },
  rowNameUnread:  { fontFamily: F.bold, fontWeight: '700', color: colors.fg1 },
  time:           { fontSize: 12, fontFamily: F.regular, color: colors.fg3 },
  timeUnread:     { fontFamily: F.semibold, color: colors.primary },
  lastMsg:        { fontSize: 14, fontFamily: F.regular, color: colors.fg3 },
  lastMsgUnread:  { color: colors.fg2 },
  unreadDot:      { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary, marginLeft: 8 },
  separator:      { height: 1, backgroundColor: colors.border, marginLeft: 90 },

  noConvos:      { alignItems: 'center', paddingVertical: 36 },
  noConvosEmoji: { fontSize: 32, marginBottom: 10 },
  noConvosText:  { fontSize: 15, fontFamily: F.medium, color: colors.fg3 },
})
