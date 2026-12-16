import { useEffect, useState, useRef } from 'react'
import {
  View, Text, StyleSheet, FlatList, TextInput,
  TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { api } from '../src/api'
import { colors, CARD_GRADIENT } from '../src/colors'
import { F } from '../src/fonts'

function formatTime(ts) {
  if (!ts) return ''
  let date
  if (typeof ts === 'number') {
    date = new Date(ts > 1e10 ? ts : ts * 1000)
  } else {
    date = new Date(ts)
  }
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
      <ActivityIndicator size="large" color={colors.primary} />
    </SafeAreaView>
  )

  return (
    <SafeAreaView style={s.root}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn} hitSlop={8}>
          <Ionicons name="chevron-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={s.headerCenter}
          onPress={() => router.push(`/users/${id}`)}
          activeOpacity={0.7}
        >
          <LinearGradient colors={CARD_GRADIENT} style={s.headerAvatar}>
            <Text style={s.headerAvatarInitial}>{(name || '?')[0]}</Text>
          </LinearGradient>
          <View>
            <Text style={s.headerName}>{name}</Text>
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
                    ? <LinearGradient colors={CARD_GRADIENT} style={s.msgAvatar}>
                        <Text style={s.msgAvatarInitial}>{(name || '?')[0]}</Text>
                      </LinearGradient>
                    : <View style={s.msgAvatarSpacer} />
                )}
                <View style={{ maxWidth: '72%' }}>
                  {mine ? (
                    <LinearGradient colors={CARD_GRADIENT} style={[s.bubble, s.bubbleMine]}>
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
            placeholderTextColor={colors.fg3}
            multiline
          />
          <TouchableOpacity
            style={[s.sendBtn, !text.trim() && s.sendBtnDisabled]}
            onPress={send}
            disabled={!text.trim()}
          >
            <Ionicons name="send" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  root:   { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },

  header:            { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.border },
  backBtn:           { width: 40, alignItems: 'flex-start' },
  headerCenter:      { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, justifyContent: 'center' },
  headerAvatar:      { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  headerAvatarInitial: { fontSize: 16, fontWeight: '700', fontFamily: F.bold, color: '#fff' },
  headerName:        { fontSize: 16, fontWeight: '700', fontFamily: F.bold, color: colors.fg1 },
  headerSub:         { fontSize: 11, fontFamily: F.regular, color: colors.fg3, marginTop: 1 },

  listContent:       { padding: 16, gap: 2 },
  listEmpty:         { flex: 1 },
  emptyWrap:         { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyText:         { fontSize: 18, fontWeight: '700', fontFamily: F.bold, color: colors.fg1, marginBottom: 6 },
  emptySub:          { fontSize: 14, fontFamily: F.regular, color: colors.fg3, textAlign: 'center' },

  msgRow:            { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 4 },
  msgRowMine:        { flexDirection: 'row-reverse' },
  msgRowTheirs:      {},
  msgAvatar:         { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginRight: 6, marginBottom: 2, flexShrink: 0 },
  msgAvatarInitial:  { fontSize: 12, fontWeight: '700', fontFamily: F.bold, color: '#fff' },
  msgAvatarSpacer:   { width: 34, flexShrink: 0 },

  bubble:            { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10 },
  bubbleMine:        { borderBottomRightRadius: 5 },
  bubbleTheirs:      { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderBottomLeftRadius: 5 },
  bubbleText:        { fontSize: 15, fontFamily: F.regular, color: colors.fg1, lineHeight: 21 },
  bubbleTextMine:    { color: '#fff' },

  time:              { fontSize: 11, fontFamily: F.regular, color: colors.fg3, marginTop: 4, marginHorizontal: 4 },
  timeMine:          { textAlign: 'right' },
  timeTheirs:        { textAlign: 'left' },

  inputRow:          { flexDirection: 'row', padding: 12, gap: 10, backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.border, alignItems: 'flex-end' },
  input:             { flex: 1, borderWidth: 1.5, borderColor: colors.border, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10, fontSize: 15, fontFamily: F.regular, color: colors.fg1, maxHeight: 100, backgroundColor: colors.bg },
  sendBtn:           { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  sendBtnDisabled:   { opacity: 0.38 },
})
