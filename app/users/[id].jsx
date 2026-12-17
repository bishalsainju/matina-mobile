import { useEffect, useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Dimensions,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import LikeIcon from '../../components/LikeIcon'
import GradientText from '../../components/GradientText'
import { LinearGradient } from 'expo-linear-gradient'
import { BlurView } from 'expo-blur'
import { api } from '../../src/api'
import { CARD_GRADIENT } from '../../src/colors'
import { F } from '../../src/fonts'

const SCREEN_W = Dimensions.get('window').width
const SLIDER_H = Math.round(SCREEN_W * 4 / 3)
const SLIDE_COUNT = 3

const INTENT_META = {
  friendship: { icon: 'people', color: '#8FD8FF', label: 'Friendship' },
  dating:     { icon: 'heart',  color: '#FF7A9E', label: 'Dating' },
  marriage:   { icon: 'diamond', color: '#FFD166', label: 'Marriage' },
}

function PhotoSlider({ profile, onBack }) {
  const [slide, setSlide] = useState(0)
  const locationLine = [profile.city, profile.state, profile.country].filter(Boolean).join(', ')

  function handleTap(e) {
    const x = e.nativeEvent.locationX
    setSlide(s => x > SCREEN_W / 2 ? Math.min(s + 1, SLIDE_COUNT - 1) : Math.max(s - 1, 0))
  }

  return (
    <View style={sl.container}>
      <TouchableOpacity activeOpacity={1} onPress={handleTap} style={sl.tapArea}>
        <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={sl.slide}>
          <View style={sl.initialWrap}><Text style={sl.initial}>{(profile.name || '?')[0]}</Text></View>
        </LinearGradient>
      </TouchableOpacity>

      <LinearGradient colors={['rgba(13,27,42,0.55)', 'transparent']} style={sl.topFade} pointerEvents="none" />
      <LinearGradient colors={['transparent', 'rgba(13,27,42,0.5)', 'rgba(13,27,42,0.95)']} locations={[0, 0.4, 1]} style={sl.bottomFade} pointerEvents="none" />

      <View style={sl.dotsRow}>
        {Array.from({ length: SLIDE_COUNT }).map((_, i) => <View key={i} style={[sl.dot, i === slide && sl.dotActive]} />)}
      </View>

      {!!profile.is_verified && (
        <View style={sl.verifiedBadge}><Ionicons name="checkmark" size={13} color="#fff" /></View>
      )}

      <TouchableOpacity onPress={onBack} hitSlop={8} activeOpacity={0.8}>
        <BlurView intensity={40} tint="dark" style={sl.backBtn}><Ionicons name="chevron-back" size={22} color="#fff" /></BlurView>
      </TouchableOpacity>

      {/* Name/age/intent + location overlaid on the photo, matching Discover's caption treatment */}
      <View style={sl.caption} pointerEvents="none">
        <View style={sl.captionNameRow}>
          <Text style={sl.captionName} numberOfLines={1}>{profile.name}<Text style={sl.captionAge}> {profile.age}</Text></Text>
          {(Array.isArray(profile.intent) ? profile.intent : [profile.intent]).map(idKey => {
            const m = INTENT_META[idKey]
            if (!m) return null
            return idKey === 'dating'
              ? <LikeIcon key={idKey} size={19} color={m.color} style={{ marginLeft: 8 }} />
              : <Ionicons key={idKey} name={m.icon} size={19} color={m.color} style={{ marginLeft: 8 }} />
          })}
        </View>
        {locationLine ? (
          <View style={sl.captionLocRow}><Ionicons name="location" size={13} color="rgba(255,255,255,0.85)" /><Text style={sl.captionLoc}> {locationLine}</Text></View>
        ) : null}
      </View>
    </View>
  )
}

const sl = StyleSheet.create({
  container:    { width: SCREEN_W, height: SLIDER_H },
  tapArea:      { ...StyleSheet.absoluteFillObject },
  slide:        { width: SCREEN_W, height: SLIDER_H, alignItems: 'center', justifyContent: 'center' },
  initialWrap:  { width: 130, height: 130, borderRadius: 65, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' },
  initial:      { fontSize: 64, fontWeight: '800', fontFamily: F.extrabold, color: '#fff' },
  topFade:      { position: 'absolute', top: 0, left: 0, right: 0, height: 90 },
  bottomFade:   { position: 'absolute', bottom: 0, left: 0, right: 0, height: 140 },
  dotsRow:      { position: 'absolute', top: 56, left: 10, right: 10, flexDirection: 'row', gap: 4 },
  dot:          { flex: 1, height: 3, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.3)' },
  dotActive:    { backgroundColor: '#fff' },
  backBtn:      { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'absolute', top: 70, left: 14 },
  verifiedBadge:{ position: 'absolute', top: 78, right: 14, width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(47,174,108,0.95)', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#0D1B2A' },
  caption:      { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 70, paddingBottom: 20 },
  captionNameRow: { flexDirection: 'row', alignItems: 'center' },
  captionName:  { fontSize: 26, fontWeight: '800', fontFamily: F.extrabold, color: '#fff', letterSpacing: -0.4 },
  captionAge:   { fontSize: 26, fontWeight: '500', fontFamily: F.medium, color: 'rgba(255,255,255,0.85)' },
  captionLocRow:{ flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  captionLoc:   { fontSize: 14, fontFamily: F.regular, color: 'rgba(255,255,255,0.85)' },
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
    api.userProfile(id).then(setProfile).catch(e => setError(e.message)).finally(() => setLoading(false))
  }, [id])

  function showToast(msg) { setToast(msg); setTimeout(() => setToast(''), 2500) }

  async function handleLike() {
    setActed(true)
    try {
      const res = await api.like(id)
      if (res.matched) { setMatched(true); showToast(`It's a match with ${profile.name}!`) }
      else { showToast(`Liked ${profile.name}`); setTimeout(() => router.back(), 1500) }
    } catch { setActed(false) }
  }
  async function handlePass() {
    setActed(true)
    try { await api.pass(id); router.back() } catch { setActed(false) }
  }

  if (loading) return <SafeAreaView style={s.center}><ActivityIndicator size="large" color="#fff" /></SafeAreaView>

  if (error || !profile) return (
    <SafeAreaView style={s.center}>
      <TouchableOpacity onPress={() => router.back()} style={s.backTop} hitSlop={8}>
        <Ionicons name="chevron-back" size={22} color="#FF7A9E" />
        <Text style={s.backTopText}>Back</Text>
      </TouchableOpacity>
      <Ionicons name="alert-circle-outline" size={40} color="rgba(255,255,255,0.4)" />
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
    <View style={s.root}>
      {toast ? <View style={s.toast}><Text style={s.toastText}>{toast}</Text></View> : null}

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <PhotoSlider profile={profile} onBack={() => router.back()} />

        <View style={s.identity}>
          {/* Name/age/intent + location now live in PhotoSlider's caption overlay above; this block covers only long bio/details below. */}
        </View>

        {matched ? (
          <TouchableOpacity onPress={goToChat} activeOpacity={0.85}>
            <LinearGradient colors={CARD_GRADIENT} style={s.msgBtn}>
              <Ionicons name="chatbubble-outline" size={18} color="#fff" style={{ marginRight: 8 }} />
              <Text style={s.msgBtnText}>Send a message</Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : showLikePass ? (
          <View style={s.actionRow}>
            <TouchableOpacity onPress={handlePass} activeOpacity={0.8}>
              <BlurView intensity={40} tint="dark" style={s.passBtn}>
                <Ionicons name="close" size={20} color="#fff" />
                <Text style={s.passBtnText}>Pass</Text>
              </BlurView>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleLike} activeOpacity={0.85} style={{ flex: 1 }}>
              <LinearGradient colors={CARD_GRADIENT} style={s.likeBtn}>
                <LikeIcon size={18} color="#fff" />
                <Text style={s.likeBtnText}>Like</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        ) : !isFromLikedMe ? (
          <TouchableOpacity onPress={goToChat} activeOpacity={0.85}>
            <LinearGradient colors={CARD_GRADIENT} style={s.msgBtn}>
              <Ionicons name="chatbubble-outline" size={18} color="#fff" style={{ marginRight: 8 }} />
              <Text style={s.msgBtnText}>Send a message</Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : null}

        {profile.bio ? <Section title="About"><Text style={s.bio}>{profile.bio}</Text></Section> : null}

        <Section title="Details">
          {profile.gender     && <Detail icon="id-card-outline"   text={profile.gender} />}
          {profile.occupation && <Detail icon="briefcase-outline" text={profile.occupation} />}
          {profile.education  && <Detail icon="school-outline"    text={profile.education} />}
          {profile.height     && <Detail icon="resize-outline"    text={profile.height} />}
          {profile.hometown   && <Detail icon="home-outline"      text={profile.hometown} />}
          {profile.religion   && <Detail icon="sparkles-outline"  text={profile.religion} />}
          {profile.community  && <Detail icon="people-outline"    text={profile.community} />}
          {profile.drinking   && <Detail icon="wine-outline"      text={`Drinks ${profile.drinking.toLowerCase()}`} />}
          {profile.smoking    && <Detail icon="flame-outline"     text={`Smokes ${profile.smoking.toLowerCase()}`} />}
          {profile.diet       && <Detail icon="nutrition-outline" text={profile.diet} />}
        </Section>

        {profile.languages?.length > 0 && (
          <Section title="Languages">{profile.languages.map(l => <Detail key={l} icon="chatbubble-outline" text={l} />)}</Section>
        )}

        {profile.interests?.length > 0 && (
          <Section title="Interests">
            <View style={s.tags}>{profile.interests.map(i => <View key={i} style={s.tag}><Text style={s.tagText}>{i}</Text></View>)}</View>
          </Section>
        )}

        {!isFromLikedMe && (
          <TouchableOpacity onPress={goToChat} activeOpacity={0.85}>
            <LinearGradient colors={CARD_GRADIENT} style={[s.msgBtn, { marginTop: 0 }]}>
              <Ionicons name="chatbubble-outline" size={18} color="#fff" style={{ marginRight: 8 }} />
              <Text style={s.msgBtnText}>Message {profile.name.split(' ')[0]}</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}
        {showLikePass && (
          <View style={[s.actionRow, { marginTop: 0 }]}>
            <TouchableOpacity onPress={handlePass} activeOpacity={0.8}>
              <BlurView intensity={40} tint="dark" style={s.passBtn}>
                <Ionicons name="close" size={20} color="#fff" />
                <Text style={s.passBtnText}>Pass</Text>
              </BlurView>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleLike} activeOpacity={0.85} style={{ flex: 1 }}>
              <LinearGradient colors={CARD_GRADIENT} style={s.likeBtn}>
                <LikeIcon size={18} color="#fff" />
                <Text style={s.likeBtnText}>Like</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  )
}

function Section({ title, children }) {
  return <View style={s.section}><GradientText style={s.sectionTitle} colors={['#C22A48', '#8E0D22']}>{title}</GradientText>{children}</View>
}
function Detail({ icon, text }) {
  return <View style={s.detail}><Ionicons name={icon} size={18} color="rgba(255,255,255,0.5)" style={{ width: 24 }} /><Text style={s.detailText}>{text}</Text></View>
}

const s = StyleSheet.create({
  root:   { flex: 1, backgroundColor: '#0D1B2A' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: '#0D1B2A' },
  scroll: { paddingBottom: 60 },
  toast:  { position: 'absolute', top: 60, alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.78)', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, zIndex: 999 },
  toastText: { color: '#fff', fontWeight: '600', fontFamily: F.semibold, fontSize: 14 },

  backTop:     { flexDirection: 'row', alignItems: 'center', marginBottom: 24, gap: 4 },
  backTopText: { color: '#FF7A9E', fontWeight: '600', fontFamily: F.semibold, fontSize: 15 },
  errorText:   { fontSize: 15, fontFamily: F.regular, color: 'rgba(255,255,255,0.5)', marginTop: 12 },

  identity:   { alignItems: 'center', paddingHorizontal: 24, paddingTop: 18, paddingBottom: 16 },
  name:       { fontSize: 24, fontWeight: '700', fontFamily: F.bold, color: '#fff', marginBottom: 4, letterSpacing: -0.3 },
  locationRow:{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  location:   { fontSize: 14, fontFamily: F.regular, color: 'rgba(255,255,255,0.5)' },
  intents:    { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
  intentChip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', borderRadius: 99, paddingHorizontal: 13, paddingVertical: 6 },
  intentText: { fontSize: 13, fontFamily: F.semibold, color: '#fff', fontWeight: '600' },

  msgBtn:      { marginHorizontal: 20, marginBottom: 16, borderRadius: 14, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', shadowColor: '#FF4D6D', shadowOpacity: 0.35, shadowRadius: 12, elevation: 5 },
  msgBtnText:  { fontSize: 16, fontWeight: '700', fontFamily: F.bold, color: '#fff' },
  actionRow:   { flexDirection: 'row', gap: 12, marginHorizontal: 20, marginBottom: 16 },
  passBtn:     { flex: 1, paddingVertical: 14, borderRadius: 14, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 6, overflow: 'hidden' },
  passBtnText: { color: '#fff', fontWeight: '700', fontFamily: F.bold, fontSize: 15 },
  likeBtn:     { paddingVertical: 14, borderRadius: 14, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 6, shadowColor: '#FF4D6D', shadowOpacity: 0.35, shadowRadius: 10, elevation: 4 },
  likeBtnText: { color: '#fff', fontWeight: '700', fontFamily: F.bold, fontSize: 15 },

  section:      { marginHorizontal: 20, marginBottom: 14, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  sectionTitle: { fontSize: 11, fontWeight: '700', fontFamily: F.bold, color: '#E31C5F', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.8 },
  bio:          { fontSize: 15, fontFamily: F.regular, color: 'rgba(255,255,255,0.85)', lineHeight: 22 },
  detail:       { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  detailText:   { fontSize: 15, fontFamily: F.regular, color: '#fff', flex: 1 },
  tags:         { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag:          { backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', borderRadius: 99, paddingHorizontal: 12, paddingVertical: 5 },
  tagText:      { fontSize: 13, fontFamily: F.semibold, color: '#fff', fontWeight: '600' },
})
