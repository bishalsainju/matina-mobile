import { useEffect, useState, useRef } from 'react'
import {
  View, Text, StyleSheet, FlatList, TextInput,
  TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { api } from '../src/api'
import { F } from '../src/fonts'

function avatarTone(seed) {
  const TONES = ['#FF7A59', '#FF4D6D', '#E8395A', '#C22A48']
  return TONES[(parseInt(seed) || 0) % TONES.length]
}

function formatTime(ts) {
  if (!ts) return ''
  let date
  if (typeof ts === 'number') date = new Date(ts > 1e10 ? ts : ts * 1000)
  else date = new Date(ts)
  if (isNaN(date.getTime())) return ''
  const now = new Date()
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  if (date.toDateString() === now.toDateString()) return time
  if (date.toDateString() === yesterday.toDateString()) return `Yesterday · ${time}`
  return `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })} · ${time}`
}

export default function Chat() {
  const { id, name, seed } = useLocalSearchParams()
  const router = useRouter()
  const [messages, setMessages] = useState([])
  const [text, setText]         = useState('')
  const [loading, setLoading]   = useState(true)
  const [myId, setMyId]         = useState(null)
  const listRef = useRef(null)

  const bgColor = avatarTone(seed)

  useEffect(() => {
    api.me().then(p => setMyId(p.user_id)).catch(() => {})
    AsyncStorage.setItem(`nh_seen_${id}`, String(Date.now()))
    loadMessages()
    const timer = setInterval(() => {
      loadMessages()
      AsyncStorage.setItem(`nh_seen_${id}`, String(Date.now()))
    }, 5000)
    return () => clearInterval(timer)
  }, [id])

  async function loadMessages() {
    try {
      const data = await api.messages(id)
      setMessages(data ?? [])
    } catch {
      setMessages([])
    }
    setLoading(false)
  }

  async function send() {
    const trimmed = text.trim()
    if (!trimmed) return
    setText('')
    try {
      await api.sendMessage(id, trimmed)
      loadMessages()
    } catch {}
  }

  if (loading) return (
    <SafeAreaView style={s.center}>
      <ActivityIndicator size="large" color="#fff" />
    </SafeAreaView>
  )

  return (
    <SafeAreaView style={s.root}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn} hitSlop={8}>
          <Ionicons name="chevron-back" size={24} color="#FF7A9E" />
        </TouchableOpacity>
        <TouchableOpacity
          style={s.headerCenter}
          onPress={() => router.push(`/users/${id}`)}
          activeOpacity={0.7}
        >
          <View style={[s.headerAvatar, { backgroundColor: bgColor }]}>
            <Text style={s.headerAvatarInitial}>{(name || '?')[0]}</Text>
          </View>
          <View style={{ flexShrink: 1 }}>
            <Text style={s.headerName} numberOfLines={1}>{name}</Text>
            <Text style={s.headerSub}>View profile</Text>
          </View>
        </TouchableOpacity>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(m, i) => String(m.id ?? i)}
          contentContainerStyle={[s.listContent, messages.length === 0 && s.listEmpty]}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
          ListEmptyComponent={
            <View style={s.emptyWrap}>
              <Text style={s.emptyText}>Say hi to {name}!</Text>
              <Text style={s.emptySub}>You're matched — send the first message.</Text>
            </View>
          }
          renderItem={({ item, index }) => {
            const mine    = item.mine ?? (item.sender_id === myId)
            const prev    = messages[index - 1]
            const prevMine = prev ? (prev.mine ?? (prev.sender_id === myId)) : null
            const isFirst = !prev || prevMine !== mine
            return (
              <View style={[s.msgRow, mine ? s.msgRowMine : s.msgRowTheirs]}>
                {!mine && (
                  isFirst
                    ? <View style={[s.msgAvatar, { backgroundColor: bgColor }]}>
                        <Text style={s.msgAvatarInitial}>{(name || '?')[0]}</Text>
                      </View>
                    : <View style={s.msgAvatarSpacer} />
                )}
                <View style={{ maxWidth: '72%' }}>
                  {mine ? (
                    <LinearGradient colors={['#FF7A59', '#FF4D6D']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[s.bubble, s.bubbleMine]}>
                      <Text style={[s.bubbleText, s.bubbleTextMine]}>{item.content}</Text>
                    </LinearGradient>
                  ) : (
                    <View style={[s.bubble, s.bubbleTheirs]}>
                      <Text style={s.bubbleText}>{item.content}</Text>
                    </View>
                  )}
                  {item.created_at ? (
                    <Text style={[s.time, mine ? s.timeMine : s.timeTheirs]}>
                      {formatTime(item.created_at)}
                    </Text>
                  ) : null}
                </View>
              </View>
            )
          }}
        />

        <View style={s.inputRow}>
          <TextInput
            style={s.input}
            value={text}
            onChangeText={setText}
            placeholder="Type a message…"
            placeholderTextColor="rgba(255,255,255,0.4)"
            multiline
          />
          <TouchableOpacity onPress={send} disabled={!text.trim()} style={{ opacity: text.trim() ? 1 : 0.38 }}>
            <LinearGradient colors={['#FF7A59', '#FF4D6D']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.sendBtn}>
              <Ionicons name="send" size={18} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  root:   { flex: 1, backgroundColor: '#0D1B2A' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0D1B2A' },

  header:            { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, backgroundColor: 'rgba(255,255,255,0.04)', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  backBtn:           { width: 40, alignItems: 'flex-start' },
  headerCenter:      { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, justifyContent: 'center' },
  headerAvatar:      { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  headerAvatarInitial: { fontSize: 16, fontWeight: '700', fontFamily: F.bold, color: '#fff' },
  headerName:        { fontSize: 16, fontWeight: '700', fontFamily: F.bold, color: '#fff' },
  headerSub:         { fontSize: 11, fontFamily: F.regular, color: 'rgba(255,255,255,0.5)', marginTop: 1 },

  listContent:       { padding: 16, gap: 2 },
  listEmpty:         { flex: 1 },
  emptyWrap:         { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyText:         { fontSize: 18, fontWeight: '700', fontFamily: F.bold, color: '#fff', marginBottom: 6 },
  emptySub:          { fontSize: 14, fontFamily: F.regular, color: 'rgba(255,255,255,0.5)', textAlign: 'center' },

  msgRow:            { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 4 },
  msgRowMine:        { flexDirection: 'row-reverse' },
  msgRowTheirs:      {},
  msgAvatar:         { width: 28, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center', marginRight: 6, marginBottom: 2, flexShrink: 0 },
  msgAvatarInitial:  { fontSize: 12, fontWeight: '700', fontFamily: F.bold, color: '#fff' },
  msgAvatarSpacer:   { width: 34, flexShrink: 0 },

  bubble:            { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10 },
  bubbleMine:        { borderBottomRightRadius: 5 },
  bubbleTheirs:      { backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', borderBottomLeftRadius: 5 },
  bubbleText:        { fontSize: 15, fontFamily: F.regular, color: '#fff', lineHeight: 21 },
  bubbleTextMine:    { color: '#fff' },

  time:              { fontSize: 11, fontFamily: F.regular, color: 'rgba(255,255,255,0.4)', marginTop: 4, marginHorizontal: 4 },
  timeMine:          { textAlign: 'right' },
  timeTheirs:        { textAlign: 'left' },

  inputRow:          { flexDirection: 'row', padding: 12, gap: 10, backgroundColor: 'rgba(255,255,255,0.04)', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.08)', alignItems: 'flex-end' },
  input:             { flex: 1, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10, fontSize: 15, fontFamily: F.regular, color: '#fff', maxHeight: 100, backgroundColor: 'rgba(255,255,255,0.06)' },
  sendBtn:           { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
})
