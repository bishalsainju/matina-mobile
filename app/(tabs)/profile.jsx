import { useCallback, useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView, Image,
  TouchableOpacity, ActivityIndicator, Alert,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter, useFocusEffect } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import * as ImagePicker from 'expo-image-picker'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { api } from '../../src/api'
import { CARD_GRADIENT } from '../../src/colors'
import { uploadPhoto } from '../../src/photoUpload'
import LikeIcon from '../../components/LikeIcon'
import GradientText from '../../components/GradientText'
import VerifiedBadge from '../../components/VerifiedBadge'
import { F } from '../../src/fonts'

// Intent glyph — heart (dating), people (friendship), diamond (marriage). Same map as Discover.
const INTENT_META = {
  friendship: { icon: 'people', color: '#8FD8FF', label: 'Friendship' },
  dating:     { icon: 'heart',  color: '#FF7A9E', label: 'Dating' },
  marriage:   { icon: 'diamond', color: '#FFD166', label: 'Marriage' },
}

const TIERS = [
  { id: 'free',     label: 'Free',     icon: null,     price: 'Free',      color: 'rgba(255,255,255,0.6)', features: ['10 likes/day', 'Unlimited pass'] },
  { id: 'gold',     label: 'Gold',     icon: 'medal',  price: '$19.99/mo', color: '#F5C542', features: ['50 likes/day', 'Undo swipes'] },
  { id: 'platinum', label: 'Platinum', icon: 'ribbon', price: '$29.99/mo', color: '#B891FF', features: ['150 likes/day', 'Undo', 'Super Like', 'See who liked you'] },
  { id: 'diamond',  label: 'Diamond',  icon: 'diamond',price: '$39.99/mo', color: '#7BE0EF', features: ['Unlimited likes', 'Undo', 'Super Like', 'See who liked', 'Location filter'] },
]

function completionPct(p) {
  const checks = [
    p.bio, p.occupation, p.education, p.height,
    p.city, p.religion, p.community, p.diet,
    p.languages?.length > 0, p.interests?.length > 0,
  ]
  return Math.round(checks.filter(Boolean).length / checks.length * 100)
}

export default function Profile() {
  const router = useRouter()
  const [profile,      setProfile]      = useState(null)
  const [loading,      setLoading]      = useState(true)
  const [loadError,    setLoadError]    = useState(false)
  const [tier,         setTierState]    = useState('free')
  const [savingPhoto,  setSavingPhoto]  = useState(false)

  useFocusEffect(useCallback(() => {
    loadProfile()
    AsyncStorage.getItem('nh_tier').then(v => setTierState(v || 'free'))
  }, []))

  function loadProfile() {
    setLoading(true)
    setLoadError(false)
    api.me()
      .then(setProfile)
      .catch(() => { setLoadError(true); Alert.alert('Could not load profile') })
      .finally(() => setLoading(false))
  }

  async function setTier(t) {
    setTierState(t)
    await AsyncStorage.setItem('nh_tier', t)
  }

  async function pickPhoto() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (perm.status !== 'granted') {
      Alert.alert('Permission needed', 'Allow photo library access in Settings to upload a photo.')
      return
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.85,
    })
    if (result.canceled || !result.assets?.[0]) return

    const localUri = result.assets[0].uri
    const previousPhotos = profile.photos || []
    setProfile(p => ({ ...p, photos: [localUri, ...previousPhotos.slice(1)] }))
    setSavingPhoto(true)
    try {
      const hostedUri = await uploadPhoto(localUri)
      const newPhotos = [hostedUri, ...previousPhotos.slice(1)]
      await api.updateMe({ photos: newPhotos })
      setProfile(p => ({ ...p, photos: newPhotos }))
    } catch (e) {
      setProfile(p => ({ ...p, photos: previousPhotos }))
      Alert.alert('Could not save photo', e.message || 'Please try again.')
    } finally {
      setSavingPhoto(false)
    }
  }

  async function logout() {
    await AsyncStorage.removeItem('nh_token')
    router.replace('/(auth)/login')
  }

  if (loading) return (
    <SafeAreaView style={s.center}>
      <ActivityIndicator size="large" color="#fff" />
    </SafeAreaView>
  )
  if (!profile) return (
    <SafeAreaView style={s.center}>
      <Ionicons name="alert-circle-outline" size={40} color="rgba(255,255,255,0.4)" />
      <Text style={{ fontSize: 15, fontFamily: F.regular, color: 'rgba(255,255,255,0.6)', marginTop: 12, marginBottom: 20 }}>
        {loadError ? 'Could not load your profile' : 'No profile found'}
      </Text>
      <TouchableOpacity onPress={loadProfile} style={[s.editBtn, { marginHorizontal: 0, marginBottom: 12, backgroundColor: '#FF4D6D' }]}>
        <Text style={s.editBtnText}>Retry</Text>
      </TouchableOpacity>
      <TouchableOpacity style={s.logoutRow} onPress={logout}>
        <Ionicons name="log-out-outline" size={18} color="rgba(255,255,255,0.5)" style={{ marginRight: 8 }} />
        <Text style={s.logoutText}>Sign out</Text>
      </TouchableOpacity>
    </SafeAreaView>
  )

  const intents     = Array.isArray(profile.intent) ? profile.intent : []
  const locationStr = [profile.city, profile.state, profile.country]
    .filter((v, i) => v && !(i > 0 && profile.city?.includes(v)))
    .join(', ')
  const completion  = completionPct(profile)
  const firstPhoto  = profile.photos?.[0]

  return (
    <SafeAreaView style={s.root}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.avatarSection}>
          <TouchableOpacity onPress={pickPhoto} activeOpacity={0.85} disabled={savingPhoto}>
            {firstPhoto ? (
              <Image source={{ uri: firstPhoto }} style={s.avatarPhoto} />
            ) : (
              <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.avatar}>
                <Text style={s.avatarInitial}>{(profile.name || '?')[0]}</Text>
              </LinearGradient>
            )}
            {savingPhoto && (
              <View style={s.avatarSavingOverlay}><ActivityIndicator size="small" color="#fff" /></View>
            )}
            {!!profile.is_verified && <VerifiedBadge size={26} style={s.verifiedBadge} />}
            <View style={s.cameraBtn}><Ionicons name="camera" size={12} color="#fff" /></View>
          </TouchableOpacity>
        </View>

        <View style={s.identity}>
          <Text style={s.name}>{profile.name}{profile.age ? `, ${profile.age}` : ''}</Text>
          {locationStr ? (
            <View style={s.locationRow}><Ionicons name="location" size={13} color="rgba(255,255,255,0.5)" /><Text style={s.location}> {locationStr}</Text></View>
          ) : null}
          {intents.length > 0 && (
            <View style={s.intents}>
              {intents.map(id => {
                const m = INTENT_META[id]
                if (!m) return null
                return (
                  <View key={id} style={s.intentChip}>
                    {id === 'dating'
                      ? <LikeIcon size={13} color={m.color} />
                      : <Ionicons name={m.icon} size={13} color={m.color} />}
                    <Text style={s.intentText}>{m.label}</Text>
                  </View>
                )
              })}
            </View>
          )}
        </View>

        {completion < 100 && (
          <View style={s.completionCard}>
            <View style={s.completionTop}>
              <Text style={s.completionLabel}>Profile strength</Text>
              <Text style={s.completionPct}>{completion}%</Text>
            </View>
            <View style={s.completionTrack}>
              <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[s.completionFill, { width: `${completion}%` }]} />
            </View>
            <Text style={s.completionHint}>A complete profile gets 3× more matches</Text>
          </View>
        )}

        <TouchableOpacity onPress={() => router.push('/edit-profile')} activeOpacity={0.85}>
          <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.editBtn}>
            <Ionicons name="create-outline" size={18} color="#fff" style={{ marginRight: 8 }} />
            <Text style={s.editBtnText}>Edit Profile</Text>
          </LinearGradient>
        </TouchableOpacity>

        {profile.bio ? (
          <Section title="About"><Text style={s.bio}>{profile.bio}</Text></Section>
        ) : null}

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
          <Section title="Languages">
            {profile.languages.map(l => <Detail key={l} icon="chatbubble-outline" text={l} />)}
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

        <View style={s.devCard}>
          <View style={s.devRow}>
            <Ionicons name="construct-outline" size={16} color="rgba(255,255,255,0.5)" style={{ marginRight: 8 }} />
            <Text style={s.devLabel}>Dev — Select Tier</Text>
          </View>
          {TIERS.map(t => (
            <TouchableOpacity
              key={t.id}
              style={[s.tierRow, tier === t.id && { borderColor: t.color, backgroundColor: `${t.color}22` }]}
              onPress={() => setTier(t.id)}
              activeOpacity={0.75}
            >
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                  {t.icon && <Ionicons name={t.icon} size={14} color={tier === t.id ? t.color : 'rgba(255,255,255,0.7)'} />}
                  <Text style={[s.tierLabel, { color: tier === t.id ? t.color : '#fff' }]}>{t.label}</Text>
                </View>
                <Text style={s.tierFeatures}>{t.features.join(' · ')}</Text>
              </View>
              <View style={s.tierRight}>
                <Text style={[s.tierPrice, { color: tier === t.id ? t.color : 'rgba(255,255,255,0.5)' }]}>{t.price}</Text>
                {tier === t.id && <Ionicons name="checkmark-circle" size={16} color={t.color} style={{ marginLeft: 6 }} />}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={s.logoutRow} onPress={logout}>
          <Ionicons name="log-out-outline" size={18} color="rgba(255,255,255,0.5)" style={{ marginRight: 8 }} />
          <Text style={s.logoutText}>Sign out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}

function Section({ title, children }) {
  return (
    <View style={s.section}>
      <GradientText style={s.sectionTitle} colors={['#C22A48', '#8E0D22']}>{title}</GradientText>
      {children}
    </View>
  )
}
function Detail({ icon, text }) {
  return (
    <View style={s.detail}>
      <Ionicons name={icon} size={18} color="rgba(255,255,255,0.5)" style={{ width: 24 }} />
      <Text style={s.detailText}>{text}</Text>
    </View>
  )
}

const s = StyleSheet.create({
  root:   { flex: 1, backgroundColor: '#0D1B2A' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0D1B2A' },
  scroll: { paddingBottom: 130 },

  avatarSection: { alignItems: 'center', paddingTop: 28, paddingBottom: 4 },
  avatar:        { width: 108, height: 108, borderRadius: 54, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)' },
  avatarPhoto:   { width: 108, height: 108, borderRadius: 54 },
  avatarSavingOverlay: { position: 'absolute', top: 0, left: 0, width: 108, height: 108, borderRadius: 54, backgroundColor: 'rgba(13,27,42,0.55)', alignItems: 'center', justifyContent: 'center' },
  avatarInitial: { fontSize: 46, fontWeight: '700', fontFamily: F.bold, color: '#fff' },
  verifiedBadge: { position: 'absolute', bottom: 2, right: 2 },
  cameraBtn:     { position: 'absolute', bottom: 2, left: 2, width: 26, height: 26, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#0D1B2A' },

  identity:   { alignItems: 'center', paddingHorizontal: 24, paddingTop: 14, paddingBottom: 18 },
  name:       { fontSize: 24, fontWeight: '700', fontFamily: F.bold, color: '#fff', marginBottom: 4, letterSpacing: -0.3 },
  locationRow:{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  location:   { fontSize: 14, fontFamily: F.regular, color: 'rgba(255,255,255,0.5)' },
  intents:    { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
  intentChip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', borderRadius: 99, paddingHorizontal: 13, paddingVertical: 6 },
  intentText: { fontSize: 13, fontFamily: F.semibold, color: '#fff', fontWeight: '600' },

  completionCard:  { marginHorizontal: 20, marginBottom: 14, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  completionTop:   { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  completionLabel: { fontSize: 13, fontWeight: '600', fontFamily: F.semibold, color: 'rgba(255,255,255,0.75)' },
  completionPct:   { fontSize: 13, fontWeight: '700', fontFamily: F.bold, color: '#FF7A9E' },
  completionTrack: { height: 6, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 99, overflow: 'hidden', marginBottom: 8 },
  completionFill:  { height: 6, borderRadius: 99 },
  completionHint:  { fontSize: 12, fontFamily: F.regular, color: 'rgba(255,255,255,0.5)' },

  editBtn:     { marginHorizontal: 20, marginBottom: 20, borderRadius: 14, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', shadowColor: '#FF4D6D', shadowOpacity: 0.35, shadowRadius: 12, elevation: 5 },
  editBtnText: { fontSize: 16, fontWeight: '700', fontFamily: F.bold, color: '#fff' },

  section:      { marginHorizontal: 20, marginBottom: 14, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  sectionTitle: { fontSize: 11, fontWeight: '700', fontFamily: F.bold, color: '#E31C5F', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.8 },
  bio:          { fontSize: 15, fontFamily: F.regular, color: 'rgba(255,255,255,0.85)', lineHeight: 22 },
  detail:       { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  detailText:   { fontSize: 15, fontFamily: F.regular, color: '#fff', flex: 1 },
  tags:         { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag:          { backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', borderRadius: 99, paddingHorizontal: 12, paddingVertical: 5 },
  tagText:      { fontSize: 13, fontFamily: F.semibold, color: '#fff', fontWeight: '600' },

  devCard:      { marginHorizontal: 20, marginBottom: 8, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', borderStyle: 'dashed' },
  devRow:       { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  devLabel:     { fontSize: 13, fontWeight: '600', fontFamily: F.semibold, color: 'rgba(255,255,255,0.5)' },
  tierRow:      { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', borderRadius: 10, padding: 10, marginBottom: 8, backgroundColor: 'rgba(255,255,255,0.02)' },
  tierLabel:    { fontSize: 14, fontWeight: '700', fontFamily: F.bold },
  tierFeatures: { fontSize: 11, fontFamily: F.regular, color: 'rgba(255,255,255,0.5)', lineHeight: 15 },
  tierRight:    { flexDirection: 'row', alignItems: 'center', marginLeft: 8 },
  tierPrice:    { fontSize: 12, fontWeight: '600', fontFamily: F.semibold },

  logoutRow:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 20, marginTop: 4 },
  logoutText:  { fontSize: 14, fontFamily: F.semibold, color: 'rgba(255,255,255,0.5)', fontWeight: '600' },
})
