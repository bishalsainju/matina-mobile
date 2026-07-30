import { useEffect, useState, useRef } from 'react'
import {
  View, Text, StyleSheet, FlatList, TextInput,
  TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { api } from '../src/api'
import { colors } from '../src/colors'

export default function Chat() {
  const { id, name } = useLocalSearchParams()
  const router = useRouter()
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [myId, setMyId] = useState(null)
  const listRef = useRef(null)

  useEffect(() => {
    api.me().then(p => setMyId(p.user_id)).catch(() => {})
    loadMessages()
    const timer = setInterval(loadMessages, 5000)
    return () => clearInterval(timer)
  }, [id])

  async function loadMessages() {
    try {
      const data = await api.messages(id)
      setMessages(data)
    } catch {}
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
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.back}>
          <Text style={s.backText}>←</Text>
        </TouchableOpacity>
        <Text style={s.title}>{name}</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={0}>
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(m, i) => String(m.id ?? i)}
          contentContainerStyle={{ padding: 16, gap: 8 }}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
          renderItem={({ item }) => {
            const mine = item.from_user_id === myId
            return (
              <View style={[s.bubble, mine ? s.mine : s.theirs]}>
                <Text style={[s.bubbleText, mine && { color: '#fff' }]}>{item.text}</Text>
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
          <TouchableOpacity style={s.sendBtn} onPress={send}>
            <Text style={s.sendText}>Send</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  root:       { flex: 1, backgroundColor: colors.bg },
  center:     { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  header:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.border },
  back:       { width: 40, alignItems: 'flex-start' },
  backText:   { fontSize: 22, color: colors.primary, fontWeight: '600' },
  title:      { fontSize: 17, fontWeight: '700', color: colors.fg1 },
  bubble:     { maxWidth: '75%', borderRadius: 16, padding: 12 },
  mine:       { alignSelf: 'flex-end', backgroundColor: colors.primary },
  theirs:     { alignSelf: 'flex-start', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  bubbleText: { fontSize: 15, color: colors.fg1, lineHeight: 20 },
  inputRow:   { flexDirection: 'row', padding: 12, gap: 10, backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.border },
  input:      { flex: 1, borderWidth: 1.5, borderColor: colors.border, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, fontSize: 15, color: colors.fg1, maxHeight: 100 },
  sendBtn:    { backgroundColor: colors.primary, borderRadius: 20, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' },
  sendText:   { color: '#fff', fontWeight: '700', fontSize: 15 },
})
