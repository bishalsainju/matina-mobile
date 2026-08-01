import { useEffect, useState, useRef } from 'react'
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Dimensions,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { api } from '../../src/api'
import { colors } from '../../src/colors'
import { F } from '../../src/fonts'

const SCREEN_W = Dimensions.get('window').width
const SLIDER_H = Math.round(SCREEN_W * 1.2)

const INTENTS = {
  friendship: '🤝 Friendship',
  dating:     '💕 Dating',
  marriage:   '💍 Marriage',
}

function cardColors(seed) {
  const h = parseInt(seed) || 30
  return [
    `hsl(${h},68%,62%)`,
    `hsl(${(h + 65) % 360},60%,55%)`,
    `hsl(${(h + 130) % 360},72%,66%)`,
  ]
}

function coverColor(seed) {
  const h = parseInt(seed) || 30
  return `hsl(${h},62%,54%)`
}

function PhotoSlider({ profile, onBack }) {
  const [slide, setSlide] = useState(0)
  const photos = cardColors(profile.avatar_seed)

  function handleTap(e) {
    const x = e.nativeEvent.locationX
    setSlide(s => x > SCREEN_W / 2
      ? Math.min(s + 1, photos.length - 1)
      : Math.max(s - 1, 0))
  }

  return (
    <View style={sl.container}>
      <TouchableOpacity activeOpacity={1} onPress={handleTap} style={sl.tapArea}>
        <View style={[sl.slide, { backgroundColor: photos[slide] }]}>
          <View style={sl.initialWrap}>
            <Text style={sl.initial}>{(profile.name || '?')[0]}</Text>
          </View>
        </View>
      </TouchableOpacity>

      {/* Tap-zone indicators */}
      <View style={sl.dotsRow}>
        {photos.map((_, i) => (
          <View key={i} style={[sl.dot, i === slide && sl.dotActive]} />
        ))}
      </View>

      {/* Verified badge */}
      {!!profile.is_verified && (
        <View style={sl.verifiedBadge}>
          <Text style={{ color: '#fff', fontWeight: '800', fontSize: 11 }}>✓</Text>
        </View>
      )}

      {/* Back button — sits above tap area */}
      <TouchableOpacity style={sl.backBtn} onPress={onBack} hitSlop={8}>
        <Ionicons name="chevron-back" size={22} color="#fff" />
      </TouchableOpacity>
    </View>
  )
}

const sl = StyleSheet.create({
  container:    { width: SCREEN_W, height: SLIDER_H },
  tapArea:      { ...StyleSheet.absoluteFillObject },
  slide:        { width: SCREEN_W, height: SLIDER_H, alignItems: 'center', justifyContent: 'center' },
  initialWrap:  { width: 130, height: 130, borderRadius: 65, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' },
  initial:      { fontSize: 64, fontWeight: '800', color: '#fff' },
  dotsRow:      { position: 'absolute', top: 14, left: 10, right: 10, flexDirection: 'row', gap: 4 },
  dot:          { flex: 1, height: 3, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.38)' },
  dotActive:    { backgroundColor: 'rgba(255,255,255,0.95)' },
  backBtn:      { position: 'absolute', top: 14, left: 14, width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.28)', alignItems: 'center', justifyContent: 'center' },
  verifiedBadge:{ position: 'absolute', top: 22, right: 14, width: 28, height: 28, borderRadius: 14, backgroundColor: colors.emerald, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
})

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
      <TouchableOpacity onPress={() => router.back()} style={s.backTop} hitSlop={8}>
        <Ionicons name="chevron-back" size={22} color={colors.primary} />
        <Text style={s.backTopText}>Back</Text>
      </TouchableOpacity>
      <Text style={{ fontSize: 40 }}>😕</Text>
      <Text style={s.errorText}>{error || 'Profile not found'}</Text>
    </SafeAreaView>
  )

  const intents     = Array.isArray(profile.intent) ? profile.intent : []
  const locationStr = [profile.city, profile.state, profile.country].filter(Boolean).join(', ')

  function goToChat() {
    router.push(`/chat?id=${profile.user_id}&name=${encodeURIComponent(profile.name)}&seed=${profile.avatar_seed}`)
  }

  const showLikePass = isFromLikedMe && !acted && !matched

  return (
    <SafeAreaView style={s.root}>
      {toast ? <View style={s.toast}><Text style={s.toastText}>{toast}</Text></View> : null}

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* Photo slider */}
        <PhotoSlider profile={profile} onBack={() => router.back()} />

        {/* Name / location / intents */}
        <View style={s.identity}>
          <Text style={s.name}>{profile.name}{profile.age ? `, ${profile.age}` : ''}</Text>
          {locationStr ? <Text style={s.location}>📍 {locationStr}</Text> : null}
          {intents.length > 0 && (
            <View style={s.intents}>
              {intents.map(i => INTENTS[i] ? (
                <View key={i} style={s.intentChip}>
                  <Text style={s.intentText}>{INTENTS[i]}</Text>
                </View>
              ) : null)}
            </View>
          )}
        </View>

        {/* Primary CTA */}
        {matched ? (
          <TouchableOpacity style={s.msgBtn} onPress={goToChat}>
            <Ionicons name="chatbubble-outline" size={18} color="#fff" style={{ marginRight: 8 }} />
            <Text style={s.msgBtnText}>Send a message</Text>
          </TouchableOpacity>
        ) : showLikePass ? (
          <View style={s.actionRow}>
            <TouchableOpacity style={s.passBtn} onPress={handlePass}>
              <Ionicons name="close" size={22} color="#EF4444" />
              <Text style={s.passBtnText}>Pass</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.likeBtn} onPress={handleLike}>
              <Ionicons name="heart" size={20} color="#fff" />
              <Text style={s.likeBtnText}>Like</Text>
            </TouchableOpacity>
          </View>
        ) : !isFromLikedMe ? (
          <TouchableOpacity style={s.msgBtn} onPress={goToChat}>
            <Ionicons name="chatbubble-outline" size={18} color="#fff" style={{ marginRight: 8 }} />
            <Text style={s.msgBtnText}>Send a message</Text>
          </TouchableOpacity>
        ) : null}

        {/* About */}
        {profile.bio ? (
          <Section title="About">
            <Text style={s.bio}>{profile.bio}</Text>
          </Section>
        ) : null}

        {/* Details */}
        <Section title="Details">
          {profile.gender     && <Detail icon="id-card-outline"   text={profile.gender} />}
          {profile.occupation && <Detail icon="briefcase-outline" text={profile.occupation} />}
          {profile.education  && <Detail icon="school-outline"    text={profile.education} />}
          {profile.height     && <Detail icon="resize-outline"    text={profile.height} />}
          {profile.hometown   && <Detail icon="home-outline"      text={profile.hometown} />}
          {profile.religion   && <Detail icon="sparkles-outline"  text={profile.religion} />}
          {profile.community  && <Detail icon="people-outline"    text={profile.community} />}
          {profile.drinking   && <Detail icon="wine-outline"      text={`Drinks ${profile.drinking.toLowerCase()}`} />}
          {profile.smoking    && <Detail icon="flame-outline"    text={`Smokes ${profile.smoking.toLowerCase()}`} />}
          {profile.diet       && <Detail icon="nutrition-outline" text={profile.diet} />}
        </Section>

        {/* Languages */}
        {profile.languages?.length > 0 && (
          <Section title="Languages">
            {profile.languages.map(l => (
              <Detail key={l} icon="chatbubble-outline" text={l} />
            ))}
          </Section>
        )}

        {/* Interests */}
        {profile.interests?.length > 0 && (
          <Section title="Interests">
            <View style={s.tags}>
              {profile.interests.map(i => (
                <View key={i} style={s.tag}>
                  <Text style={s.tagText}>{i}</Text>
                </View>
              ))}
            </View>
          </Section>
        )}

        {/* Bottom repeat CTAs */}
        {!isFromLikedMe && (
          <TouchableOpacity style={[s.msgBtn, { marginTop: 0 }]} onPress={goToChat}>
            <Ionicons name="chatbubble-outline" size={18} color="#fff" style={{ marginRight: 8 }} />
            <Text style={s.msgBtnText}>Message {profile.name.split(' ')[0]}</Text>
          </TouchableOpacity>
        )}
        {showLikePass && (
          <View style={[s.actionRow, { marginTop: 0 }]}>
            <TouchableOpacity style={s.passBtn} onPress={handlePass}>
              <Ionicons name="close" size={22} color="#EF4444" />
              <Text style={s.passBtnText}>Pass</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.likeBtn} onPress={handleLike}>
              <Ionicons name="heart" size={20} color="#fff" />
              <Text style={s.likeBtnText}>Like</Text>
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

function Detail({ icon, text }) {
  return (
    <View style={s.detail}>
      <Ionicons name={icon} size={18} color={colors.fg3} style={{ width: 24 }} />
      <Text style={s.detailText}>{text}</Text>
    </View>
  )
}

const s = StyleSheet.create({
  root:   { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: colors.bg },
  scroll: { paddingBottom: 60 },
  toast:  { position: 'absolute', top: 60, alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.78)', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, zIndex: 999 },
  toastText: { color: '#fff', fontWeight: '600', fontFamily: F.semibold, fontSize: 14 },

  backTop:     { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  backTopText: { color: colors.primary, fontWeight: '600', fontFamily: F.semibold, fontSize: 15 },
  errorText:   { fontSize: 15, fontFamily: F.regular, color: colors.fg3, marginTop: 12 },

  identity:   { alignItems: 'center', paddingHorizontal: 24, paddingTop: 18, paddingBottom: 16 },
  name:       { fontSize: 24, fontWeight: '700', fontFamily: F.bold, color: colors.fg1, marginBottom: 4 },
  location:   { fontSize: 14, fontFamily: F.regular, color: colors.fg3, marginBottom: 10 },
  intents:    { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
  intentChip: { backgroundColor: colors.primaryLight, borderRadius: 99, paddingHorizontal: 13, paddingVertical: 5 },
  intentText: { fontSize: 13, fontFamily: F.semibold, color: colors.primaryDark, fontWeight: '600' },

  msgBtn:      { marginHorizontal: 20, marginBottom: 16, backgroundColor: colors.primary, borderRadius: 14, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', shadowColor: colors.primary, shadowOpacity: 0.3, shadowRadius: 10, elevation: 4 },
  msgBtnText:  { fontSize: 16, fontWeight: '700', fontFamily: F.bold, color: '#fff' },
  actionRow:   { flexDirection: 'row', gap: 12, marginHorizontal: 20, marginBottom: 16 },
  passBtn:     { flex: 1, paddingVertical: 14, borderRadius: 14, borderWidth: 1.5, borderColor: '#EF4444', alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 6 },
  passBtnText: { color: '#EF4444', fontWeight: '700', fontFamily: F.bold, fontSize: 15 },
  likeBtn:     { flex: 1, paddingVertical: 14, borderRadius: 14, backgroundColor: colors.primary, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 6, shadowColor: colors.primary, shadowOpacity: 0.3, shadowRadius: 8, elevation: 3 },
  likeBtnText: { color: '#fff', fontWeight: '700', fontFamily: F.bold, fontSize: 15 },

  section:      { marginHorizontal: 20, marginBottom: 14, backgroundColor: colors.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: colors.border },
  sectionTitle: { fontSize: 11, fontWeight: '700', fontFamily: F.bold, color: colors.primary, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.8 },
  bio:          { fontSize: 15, fontFamily: F.regular, color: colors.fg2, lineHeight: 22 },
  detail:       { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  detailText:   { fontSize: 15, fontFamily: F.regular, color: colors.fg2, flex: 1 },
  tags:         { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag:          { backgroundColor: colors.primaryLight, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 5 },
  tagText:      { fontSize: 13, fontFamily: F.semibold, color: colors.primaryDark, fontWeight: '600' },
})
