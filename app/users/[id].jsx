import { useEffect, useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { api } from '../../src/api'
import { colors } from '../../src/colors'

const INTENTS = {
  friendship: '🤝 Friendship',
  dating:     '💕 Dating',
  marriage:   '💍 Marriage',
}

function avatarColor(seed) {
  const h = parseInt(seed) || 30
  return `hsl(${h},80%,75%)`
}

export default function UserProfile() {
  const { id, fromLikedMe } = useLocalSearchParams()
  const router = useRouter()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')
  const [acted,   setActed]   = useState(false)
  const [matched, setMatched] = useState(false)
  const [toast,   setToast]   = useState('')

  const isFromLikedMe = fromLikedMe === 'true'

  useEffect(() => {
    api.userProfile(id)
      .then(setProfile)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [id])

  function showToast(msg) {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  async function handleLike() {
    setActed(true)
    try {
      const res = await api.like(id)
      if (res.matched) {
        setMatched(true)
        showToast(`It's a match with ${profile.name}! 💕`)
      } else {
        showToast(`Liked ${profile.name} ♥`)
        setTimeout(() => router.back(), 1500)
      }
    } catch {
      setActed(false)
    }
  }

  async function handlePass() {
    setActed(true)
    try {
      await api.pass(id)
      router.back()
    } catch {
      setActed(false)
    }
  }

  if (loading) return (
    <SafeAreaView style={s.center}>
      <ActivityIndicator size="large" color={colors.primary} />
    </SafeAreaView>
  )

  if (error || !profile) return (
    <SafeAreaView style={s.center}>
      <Text style={{ fontSize: 40 }}>😕</Text>
      <Text style={s.errorText}>{error || 'Profile not found'}</Text>
    </SafeAreaView>
  )

  const intents     = Array.isArray(profile.intent) ? profile.intent : []
  const locationStr = [profile.city, profile.state, profile.country].filter(Boolean).join(', ')

  return (
    <SafeAreaView style={s.root}>
      {toast ? <View style={s.toast}><Text style={s.toastText}>{toast}</Text></View> : null}

      <ScrollView contentContainerStyle={s.scroll}>
        <TouchableOpacity onPress={() => router.back()} style={s.back}>
          <Text style={s.backText}>← Back</Text>
        </TouchableOpacity>

        {/* Avatar */}
        <View style={s.avatarWrap}>
          <View style={[s.avatar, { backgroundColor: avatarColor(profile.avatar_seed) }]}>
            <Text style={s.avatarInitial}>{(profile.name || '?')[0]}</Text>
            {profile.is_verified ? (
              <View style={s.badge}><Text style={{ color: '#fff', fontWeight: '800', fontSize: 12 }}>✓</Text></View>
            ) : null}
          </View>
          <Text style={s.name}>{profile.name}{profile.age ? `, ${profile.age}` : ''}</Text>
          {locationStr ? <Text style={s.location}>📍 {locationStr}</Text> : null}

          {intents.length > 0 && (
            <View style={s.intents}>
              {intents.map(i => INTENTS[i] ? (
                <View key={i} style={s.intentChip}><Text style={s.intentText}>{INTENTS[i]}</Text></View>
              ) : null)}
            </View>
          )}

          {/* CTA buttons */}
          {isFromLikedMe && matched ? (
            <TouchableOpacity
              style={s.msgBtn}
              onPress={() => router.push(`/chat?id=${profile.user_id}&name=${encodeURIComponent(profile.name)}`)}
            >
              <Text style={s.msgBtnText}>💬 Send a message</Text>
            </TouchableOpacity>
          ) : isFromLikedMe && !acted ? (
            <View style={s.actionRow}>
              <TouchableOpacity style={s.passBtn} onPress={handlePass}>
                <Text style={s.passBtnText}>✕  Pass</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.likeBtn} onPress={handleLike}>
                <Text style={s.likeBtnText}>♥  Like</Text>
              </TouchableOpacity>
            </View>
          ) : !isFromLikedMe ? (
            <TouchableOpacity
              style={s.msgBtn}
              onPress={() => router.push(`/chat?id=${profile.user_id}&name=${encodeURIComponent(profile.name)}`)}
            >
              <Text style={s.msgBtnText}>💬 Send a message</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {profile.bio ? (
          <Section title="About">
            <Text style={s.bio}>{profile.bio}</Text>
          </Section>
        ) : null}

        <Section title="Details">
          {profile.gender     && <Detail emoji="🪪" text={profile.gender} />}
          {profile.occupation && <Detail emoji="💼" text={profile.occupation} />}
          {profile.education  && <Detail emoji="🎓" text={profile.education} />}
          {profile.height     && <Detail emoji="📏" text={profile.height} />}
          {profile.hometown   && <Detail emoji="🏠" text={profile.hometown} />}
          {profile.religion   && <Detail emoji="🕉" text={profile.religion} />}
          {profile.community  && <Detail emoji="👥" text={profile.community} />}
          {profile.drinking   && <Detail emoji="🍺" text={`Drinks ${profile.drinking.toLowerCase()}`} />}
          {profile.smoking    && <Detail emoji="🚬" text={`Smokes ${profile.smoking.toLowerCase()}`} />}
          {profile.diet       && <Detail emoji="🥗" text={profile.diet} />}
        </Section>

        {profile.languages?.length > 0 && (
          <Section title="Languages">
            {profile.languages.map(l => <Detail key={l} emoji="🗣" text={l} />)}
          </Section>
        )}

        {profile.interests?.length > 0 && (
          <Section title="Interests">
            <View style={s.tags}>
              {profile.interests.map(i => (
                <View key={i} style={s.tag}><Text style={s.tagText}>{i}</Text></View>
              ))}
            </View>
          </Section>
        )}

        {!isFromLikedMe && (
          <TouchableOpacity
            style={s.msgBtnBottom}
            onPress={() => router.push(`/chat?id=${profile.user_id}&name=${encodeURIComponent(profile.name)}`)}
          >
            <Text style={s.msgBtnText}>💬 Send a message to {profile.name.split(' ')[0]}</Text>
          </TouchableOpacity>
        )}

        {isFromLikedMe && !acted && !matched && (
          <View style={[s.actionRow, { marginTop: 8 }]}>
            <TouchableOpacity style={s.passBtn} onPress={handlePass}>
              <Text style={s.passBtnText}>✕  Pass</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.likeBtn} onPress={handleLike}>
              <Text style={s.likeBtnText}>♥  Like</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

function Section({ title, children }) {
  return (
    <View style={s.section}>
      <Text style={s.sectionTitle}>{title}</Text>
      {children}
    </View>
  )
}

function Detail({ emoji, text }) {
  return (
    <View style={s.detail}>
      <Text style={s.detailEmoji}>{emoji}</Text>
      <Text style={s.detailText}>{text}</Text>
    </View>
  )
}

const s = StyleSheet.create({
  root:         { flex: 1, backgroundColor: colors.bg },
  center:       { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: colors.bg },
  scroll:       { padding: 20, paddingBottom: 60 },
  toast:        { position: 'absolute', top: 60, alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.78)', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, zIndex: 999 },
  toastText:    { color: '#fff', fontWeight: '600', fontSize: 14 },
  back:         { marginBottom: 20 },
  backText:     { fontSize: 15, color: colors.primary, fontWeight: '600' },
  errorText:    { fontSize: 15, color: colors.fg3, marginTop: 12 },
  avatarWrap:   { alignItems: 'center', marginBottom: 24 },
  avatar:       { width: 110, height: 110, borderRadius: 55, alignItems: 'center', justifyContent: 'center', position: 'relative', marginBottom: 14 },
  avatarInitial:{ fontSize: 48, fontWeight: '800', color: '#fff' },
  badge:        { position: 'absolute', bottom: 4, right: 4, width: 28, height: 28, borderRadius: 14, backgroundColor: colors.emerald, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  name:         { fontSize: 24, fontWeight: '800', color: colors.fg1, marginBottom: 4 },
  location:     { fontSize: 14, color: colors.fg3, marginBottom: 12 },
  intents:      { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 16 },
  intentChip:   { backgroundColor: colors.primaryLight, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 5 },
  intentText:   { fontSize: 13, color: colors.primaryDark, fontWeight: '600' },
  actionRow:    { flexDirection: 'row', gap: 12, width: '100%', marginTop: 4 },
  passBtn:      { flex: 1, paddingVertical: 14, borderRadius: 12, borderWidth: 1.5, borderColor: '#EF4444', alignItems: 'center', backgroundColor: '#FFF5F5' },
  passBtnText:  { color: '#EF4444', fontWeight: '700', fontSize: 15 },
  likeBtn:      { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center' },
  likeBtnText:  { color: '#fff', fontWeight: '700', fontSize: 15 },
  msgBtn:       { backgroundColor: colors.primary, borderRadius: 12, paddingHorizontal: 28, paddingVertical: 13, marginTop: 4 },
  msgBtnBottom: { backgroundColor: colors.primary, borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 8 },
  msgBtnText:   { color: '#fff', fontWeight: '700', fontSize: 15 },
  bio:          { fontSize: 15, color: colors.fg2, lineHeight: 22 },
  section:      { backgroundColor: colors.card, borderRadius: 14, padding: 16, marginBottom: 14 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.fg1, marginBottom: 12 },
  detail:       { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  detailEmoji:  { fontSize: 18 },
  detailText:   { fontSize: 15, color: colors.fg2 },
  tags:         { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag:          { backgroundColor: colors.primaryLight, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 5 },
  tagText:      { fontSize: 13, color: colors.primaryDark, fontWeight: '600' },
})
