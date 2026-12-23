import { useState, useCallback } from 'react'
import { useFocusEffect, useRouter } from 'expo-router'
import {
  View, Text, StyleSheet, FlatList, ScrollView,
  TouchableOpacity, ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { LinearGradient } from 'expo-linear-gradient'
import { api } from '../../src/api'
import { CARD_GRADIENT } from '../../src/colors'
import { F } from '../../src/fonts'
import EmptyState from '../../components/EmptyState'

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
      <ActivityIndicator size="large" color="#fff" />
    </SafeAreaView>
  )

  if (matches.length === 0) return (
    <SafeAreaView style={s.center}>
      <EmptyState icon="heart-outline" title="No matches yet" body="Keep swiping — your first match is close!">
        <TouchableOpacity activeOpacity={0.85} onPress={() => router.push('/(tabs)/discover')} style={{ marginTop: 20 }}>
          <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.emptyBtn}>
            <Ionicons name="flame" size={16} color="#fff" style={{ marginRight: 6 }} />
            <Text style={s.emptyBtnText}>Start Swiping</Text>
          </LinearGradient>
        </TouchableOpacity>
      </EmptyState>
    </SafeAreaView>
  )

  const newMatches    = matches.filter(m => !m.last_message)
  const conversations = matches.filter(m =>  m.last_message)

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <FlatList
        data={conversations}
        keyExtractor={m => m.user_id}
        contentContainerStyle={s.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {newMatches.length > 0 && (
              <View style={s.newSection}>
                <Text style={s.sectionLabel}>New Matches</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={s.newRow}
                >
                  {newMatches.map((m, i) => (
                    <TouchableOpacity
                      key={m.user_id}
                      style={s.newCard}
                      activeOpacity={0.85}
                      onPress={() => router.push(`/users/${m.user_id}`)}
                    >
                      <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
                      <Text style={s.newAvatarInitial}>{(m.name || '?')[0]}</Text>
                      <View style={s.newCardOverlay}>
                        <Text style={s.newName} numberOfLines={1}>{m.name.split(' ')[0]}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
            {conversations.length > 0 && (
              <Text style={s.sectionLabel}>Messages</Text>
            )}
          </>
        }
        renderItem={({ item, index }) => {
          const lastSeenMs = seenMap[item.user_id] ?? 0
          const lastMsgMs  = item.last_message_at ? item.last_message_at * 1000 : 0
          const isUnread   = lastMsgMs > lastSeenMs
          return (
            <TouchableOpacity
              style={s.row}
              activeOpacity={0.7}
              onPress={() => router.push(`/chat?id=${item.user_id}&name=${encodeURIComponent(item.name)}&seed=${item.avatar_seed}`)}
            >
              <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.avatar}>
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
                : <Ionicons name="chevron-forward" size={16} color="rgba(255,255,255,0.35)" style={{ marginLeft: 6 }} />
              }
            </TouchableOpacity>
          )
        }}
        ListEmptyComponent={
          conversations.length === 0 && newMatches.length > 0 ? (
            <View style={s.noConvos}>
              <Ionicons name="hand-right-outline" size={22} color="rgba(255,255,255,0.5)" style={{ marginBottom: 8 }} />
              <Text style={s.noConvosText}>Say hello to your matches!</Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  root:   { flex: 1, backgroundColor: '#0D1B2A' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: '#0D1B2A' },

  emptyBtn:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 99, paddingHorizontal: 22, paddingVertical: 13, shadowColor: '#E31C5F', shadowOpacity: 0.35, shadowRadius: 12, elevation: 5 },
  emptyBtnText: { color: '#fff', fontSize: 14.5, fontWeight: '700', fontFamily: F.bold },

  sectionLabel: { fontSize: 11.5, fontWeight: '700', fontFamily: F.bold, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: 0.7, paddingHorizontal: 20, marginBottom: 12, marginTop: 20 },

  newSection:      { marginBottom: 4 },
  newRow:          { paddingHorizontal: 16, gap: 10 },
  newCard:         { width: 100, height: 138, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  newAvatarInitial:{ fontSize: 38, fontWeight: '800', fontFamily: F.extrabold, color: '#fff' },
  newCardOverlay:  { position: 'absolute', bottom: 0, left: 0, right: 0, paddingVertical: 8, paddingHorizontal: 6, backgroundColor: 'rgba(13,27,42,0.55)' },
  newName:         { fontSize: 12, fontWeight: '700', fontFamily: F.bold, color: '#fff', textAlign: 'center' },

  listContent: { paddingBottom: 100 },
  row:         { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 13 },
  avatar:      { width: 56, height: 56, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  avatarInitial: { fontSize: 22, fontWeight: '700', fontFamily: F.bold, color: '#fff' },
  rowInfo:     { flex: 1, minWidth: 0 },
  rowTop:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 },
  rowName:        { fontSize: 15, fontWeight: '600', fontFamily: F.semibold, color: '#fff', flex: 1, marginRight: 8 },
  rowNameUnread:  { fontFamily: F.bold, fontWeight: '700' },
  time:           { fontSize: 12, fontFamily: F.regular, color: 'rgba(255,255,255,0.45)' },
  timeUnread:     { fontFamily: F.semibold, color: '#FF7A9E' },
  lastMsg:        { fontSize: 14, fontFamily: F.regular, color: 'rgba(255,255,255,0.45)' },
  lastMsgUnread:  { color: 'rgba(255,255,255,0.85)' },
  unreadDot:      { width: 9, height: 9, borderRadius: 5, backgroundColor: '#FF4D6D', shadowColor: '#FF4D6D', shadowOpacity: 0.7, shadowRadius: 6, marginLeft: 8 },

  noConvos:      { alignItems: 'center', paddingVertical: 36 },
  noConvosText:  { fontSize: 15, fontFamily: F.medium, color: 'rgba(255,255,255,0.5)' },
})
