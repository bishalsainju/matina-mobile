import { useState, useCallback } from 'react'
import { useFocusEffect } from 'expo-router'
import {
  View, Text, StyleSheet, FlatList, ScrollView,
  TouchableOpacity, ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { api } from '../../src/api'
import { colors } from '../../src/colors'

function avatarColor(seed) {
  const h = parseInt(seed) || 30
  return `hsl(${h},80%,75%)`
}

function timeAgo(ts) {
  if (!ts) return ''
  const diff = Date.now() / 1000 - ts
  if (diff < 60)         return 'now'
  if (diff < 3600)       return `${Math.floor(diff / 60)}m`
  if (diff < 86400)      return `${Math.floor(diff / 3600)}h`
  return `${Math.floor(diff / 86400)}d`
}

export default function Matches() {
  const router = useRouter()
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(() => {
    setLoading(true)
    api.matches()
      .then(setMatches)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  useFocusEffect(useCallback(() => { load() }, [load]))

  if (loading) return (
    <SafeAreaView style={s.center}>
      <ActivityIndicator size="large" color={colors.primary} />
    </SafeAreaView>
  )

  if (matches.length === 0) return (
    <SafeAreaView style={s.center}>
      <Text style={{ fontSize: 48, marginBottom: 16 }}>💕</Text>
      <Text style={s.emptyHead}>No matches yet</Text>
      <Text style={s.emptyBody}>Keep swiping to find your match!</Text>
    </SafeAreaView>
  )

  const newMatches   = matches.filter(m => !m.last_message)
  const conversations = matches.filter(m => m.last_message)

  return (
    <SafeAreaView style={s.root}>
      <FlatList
        data={conversations}
        keyExtractor={m => m.user_id}
        contentContainerStyle={s.listContent}
        ListHeaderComponent={
          <>
            {/* Page header */}
            <View style={s.header}>
              <Text style={s.title}>Matches</Text>
            </View>

            {/* New Matches row */}
            {newMatches.length > 0 && (
              <View style={s.newSection}>
                <Text style={s.sectionLabel}>New Matches</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.newRow}>
                  {newMatches.map(m => (
                    <TouchableOpacity
                      key={m.user_id}
                      style={s.newCard}
                      onPress={() => router.push(`/users/${m.user_id}`)}
                    >
                      <View style={[s.newAvatar, { backgroundColor: avatarColor(m.avatar_seed) }]}>
                        <Text style={s.newAvatarInitial}>{(m.name || '?')[0]}</Text>
                        {/* Pulse ring */}
                        <View style={s.newRing} />
                      </View>
                      <Text style={s.newName} numberOfLines={1}>{m.name.split(' ')[0]}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Messages section header */}
            {conversations.length > 0 && (
              <Text style={[s.sectionLabel, { paddingHorizontal: 20, marginBottom: 8 }]}>Messages</Text>
            )}
          </>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={s.row}
            activeOpacity={0.75}
            onPress={() => router.push(`/chat?id=${item.user_id}&name=${encodeURIComponent(item.name)}`)}
          >
            <View style={[s.avatar, { backgroundColor: avatarColor(item.avatar_seed) }]}>
              <Text style={s.avatarInitial}>{(item.name || '?')[0]}</Text>
            </View>
            <View style={s.rowInfo}>
              <View style={s.rowTop}>
                <Text style={s.name}>{item.name}{item.age ? `, ${item.age}` : ''}</Text>
                <Text style={s.time}>{timeAgo(item.last_message_at)}</Text>
              </View>
              <Text style={s.lastMsg} numberOfLines={1}>
                {item.last_message || ''}
              </Text>
            </View>
          </TouchableOpacity>
        )}
        ItemSeparatorComponent={() => <View style={s.separator} />}
        ListEmptyComponent={
          conversations.length === 0 && newMatches.length > 0 ? (
            <View style={s.noConvos}>
              <Text style={s.noConvosText}>Say hello to your matches! 👋</Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  root:             { flex: 1, backgroundColor: colors.bg },
  center:           { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: colors.bg },
  emptyHead:        { fontSize: 20, fontWeight: '700', color: colors.fg1, marginBottom: 8 },
  emptyBody:        { fontSize: 14, color: colors.fg3 },

  header:           { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 8 },
  title:            { fontSize: 26, fontWeight: '800', color: colors.fg1 },

  // New Matches row
  newSection:       { marginBottom: 8 },
  sectionLabel:     { fontSize: 12, fontWeight: '700', color: colors.fg3, textTransform: 'uppercase', letterSpacing: 0.6, paddingHorizontal: 20, marginBottom: 12 },
  newRow:           { paddingHorizontal: 16, gap: 16 },
  newCard:          { alignItems: 'center', width: 72 },
  newAvatar:        { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', position: 'relative', marginBottom: 6 },
  newAvatarInitial: { fontSize: 26, fontWeight: '800', color: '#fff' },
  newRing:          { position: 'absolute', inset: -3, borderRadius: 35, borderWidth: 2.5, borderColor: colors.primary, width: 70, height: 70, top: -3, left: -3 },
  newName:          { fontSize: 12, fontWeight: '600', color: colors.fg2, textAlign: 'center' },

  // Conversation rows
  listContent:      { paddingBottom: 32 },
  row:              { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, backgroundColor: colors.bg },
  avatar:           { width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  avatarInitial:    { fontSize: 22, fontWeight: '800', color: '#fff' },
  rowInfo:          { flex: 1 },
  rowTop:           { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 },
  name:             { fontSize: 16, fontWeight: '700', color: colors.fg1 },
  time:             { fontSize: 12, color: colors.fg3 },
  lastMsg:          { fontSize: 14, color: colors.fg3 },
  separator:        { height: 1, backgroundColor: colors.border, marginLeft: 88 },

  noConvos:         { alignItems: 'center', paddingVertical: 32 },
  noConvosText:     { fontSize: 15, color: colors.fg3 },
})
