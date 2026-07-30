import { useEffect, useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, ActivityIndicator, Alert,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { api } from '../../src/api'
import { colors } from '../../src/colors'

function avatarGradient(seed) {
  const h = parseInt(seed) || 30
  return `hsl(${h},80%,75%)`
}

export default function Profile() {
  const router = useRouter()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.me()
      .then(setProfile)
      .catch(() => Alert.alert('Could not load profile'))
      .finally(() => setLoading(false))
  }, [])

  async function logout() {
    await AsyncStorage.removeItem('nh_token')
    router.replace('/(auth)/login')
  }

  if (loading) return (
    <SafeAreaView style={s.center}>
      <ActivityIndicator size="large" color={colors.primary} />
    </SafeAreaView>
  )

  if (!profile) return null

  const intents = Array.isArray(profile.intent) ? profile.intent : []
  const locationStr = [profile.city, profile.state, profile.country].filter(Boolean).join(', ')

  return (
    <SafeAreaView style={s.root}>
      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.header}>
          <Text style={s.title}>Profile</Text>
          <TouchableOpacity onPress={logout}>
            <Text style={s.logout}>Sign out</Text>
          </TouchableOpacity>
        </View>

        {/* Avatar */}
        <View style={s.avatarWrap}>
          <View style={[s.avatar, { backgroundColor: avatarGradient(profile.avatar_seed) }]}>
            <Text style={s.avatarInitial}>{(profile.name || '?')[0]}</Text>
            {profile.is_verified ? (
              <View style={s.verifiedBadge}><Text style={{ color: '#fff', fontWeight: '800', fontSize: 12 }}>✓</Text></View>
            ) : null}
          </View>
          <Text style={s.name}>{profile.name}{profile.age ? `, ${profile.age}` : ''}</Text>
          {locationStr ? <Text style={s.location}>📍 {locationStr}</Text> : null}
          {intents.length > 0 && (
            <View style={s.intents}>
              {intents.map(id => {
                const label = { friendship: '🤝 Friendship', dating: '💕 Dating', marriage: '💍 Marriage' }[id]
                return label ? <View key={id} style={s.intentChip}><Text style={s.intentText}>{label}</Text></View> : null
              })}
            </View>
          )}
        </View>

        <TouchableOpacity style={s.editBtn} onPress={() => router.push('/edit-profile')}>
          <Text style={s.editBtnText}>✏️ Edit Profile</Text>
        </TouchableOpacity>

        {/* Bio */}
        {profile.bio ? (
          <Section title="About">
            <Text style={s.bio}>{profile.bio}</Text>
          </Section>
        ) : null}

        {/* Details */}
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

        {/* Languages */}
        {profile.languages?.length > 0 && (
          <Section title="Languages">
            {profile.languages.map(l => <Detail key={l} emoji="🗣" text={l} />)}
          </Section>
        )}

        {/* Interests */}
        {profile.interests?.length > 0 && (
          <Section title="Interests">
            <View style={s.tags}>
              {profile.interests.map(i => (
                <View key={i} style={s.tag}><Text style={s.tagText}>{i}</Text></View>
              ))}
            </View>
          </Section>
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
  center:       { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  scroll:       { padding: 20, paddingBottom: 60 },
  header:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  title:        { fontSize: 24, fontWeight: '800', color: colors.fg1 },
  logout:       { fontSize: 14, color: colors.fg3, fontWeight: '600' },
  avatarWrap:   { alignItems: 'center', marginBottom: 20 },
  avatar:       { width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center', position: 'relative', marginBottom: 12 },
  avatarInitial:{ fontSize: 42, fontWeight: '800', color: '#fff' },
  verifiedBadge:{ position: 'absolute', bottom: 2, right: 2, width: 26, height: 26, borderRadius: 13, backgroundColor: colors.emerald, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  name:         { fontSize: 22, fontWeight: '800', color: colors.fg1, marginBottom: 4 },
  location:     { fontSize: 14, color: colors.fg3, marginBottom: 10 },
  intents:      { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
  intentChip:   { backgroundColor: colors.primaryLight, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 5 },
  intentText:   { fontSize: 13, color: colors.primaryDark, fontWeight: '600' },
  editBtn:      { backgroundColor: colors.card, borderRadius: 12, padding: 14, alignItems: 'center', marginBottom: 20, borderWidth: 1.5, borderColor: colors.border },
  editBtnText:  { fontSize: 15, fontWeight: '700', color: colors.fg1 },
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
