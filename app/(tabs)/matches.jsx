import { useEffect, useState } from 'react'
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { api } from '../../src/api'
import { colors } from '../../src/colors'

function avatarColors(seed) {
  const h = parseInt(seed) || 30
  return `hsl(${h},80%,75%)`
}

export default function Matches() {
  const router = useRouter()
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.matches()
      .then(setMatches)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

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

  return (
    <SafeAreaView style={s.root}>
      <View style={s.header}>
        <Text style={s.title}>Matches</Text>
      </View>
      <FlatList
        data={matches}
        keyExtractor={m => String(m.user_id)}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        renderItem={({ item }) => (
          <View style={s.row}>
            <TouchableOpacity style={s.rowLeft} onPress={() => router.push(`/users/${item.user_id}`)}>
              <View style={[s.avatar, { backgroundColor: avatarColors(item.avatar_seed) }]}>
                <Text style={s.avatarInitial}>{(item.name || '?')[0]}</Text>
              </View>
              <View style={s.info}>
                <Text style={s.name}>{item.name}{item.age ? `, ${item.age}` : ''}</Text>
                {item.city ? <Text style={s.city}>📍 {item.city}</Text> : null}
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={s.chatBtn}
              onPress={() => router.push(`/chat?id=${item.user_id}&name=${encodeURIComponent(item.name)}`)}
            >
              <Text style={s.chatEmoji}>💬</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  root:         { flex: 1, backgroundColor: colors.bg },
  center:       { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: colors.bg },
  header:       { paddingHorizontal: 20, paddingVertical: 16 },
  title:        { fontSize: 24, fontWeight: '800', color: colors.fg1 },
  emptyHead:    { fontSize: 20, fontWeight: '700', color: colors.fg1, marginBottom: 8 },
  emptyBody:    { fontSize: 14, color: colors.fg3 },
  row:          { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: 14, padding: 14, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  rowLeft:      { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar:       { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  avatarInitial:{ fontSize: 22, fontWeight: '800', color: '#fff' },
  info:         { flex: 1 },
  name:         { fontSize: 16, fontWeight: '700', color: colors.fg1 },
  city:         { fontSize: 13, color: colors.fg3, marginTop: 2 },
  chatBtn:      { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  chatEmoji:    { fontSize: 20 },
})
