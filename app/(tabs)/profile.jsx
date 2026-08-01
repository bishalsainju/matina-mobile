import { useEffect, useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView, Image,
  TouchableOpacity, ActivityIndicator, Alert,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import * as ImagePicker from 'expo-image-picker'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { api } from '../../src/api'
import { colors } from '../../src/colors'
import { F } from '../../src/fonts'

const INTENT_LABELS = {
  friendship: '🤝 Friendship',
  dating:     '💕 Dating',
  marriage:   '💍 Marriage',
}

const TIERS = [
  { id: 'free',     label: 'Free',       price: 'Free',      color: colors.fg3,  features: ['10 likes/day', 'Unlimited pass'] },
  { id: 'gold',     label: '🥇 Gold',     price: '$19.99/mo', color: '#F59E0B',   features: ['50 likes/day', 'Undo swipes'] },
  { id: 'platinum', label: '🔷 Platinum', price: '$29.99/mo', color: '#8B5CF6',   features: ['150 likes/day', 'Undo', 'Super Like ⭐', 'See who liked you'] },
  { id: 'diamond',  label: '💎 Diamond',  price: '$39.99/mo', color: '#06B6D4',   features: ['Unlimited likes', 'Undo', 'Super Like ⭐', 'See who liked', 'Location filter'] },
]

function coverColor(seed) {
  const h = parseInt(seed) || 30
  return `hsl(${h},62%,54%)`
}

function avatarColor(seed) {
  const h = parseInt(seed) || 30
  return `hsl(${h},78%,72%)`
}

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
  const [tier,         setTierState]    = useState('free')
  const [profilePhoto, setProfilePhoto] = useState(null)

  useEffect(() => {
    api.me()
      .then(setProfile)
      .catch(() => Alert.alert('Could not load profile'))
      .finally(() => setLoading(false))
    AsyncStorage.getItem('nh_tier').then(v => setTierState(v || 'free'))
    AsyncStorage.getItem('nh_profile_photo').then(uri => { if (uri) setProfilePhoto(uri) })
  }, [])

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
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    })
    if (!result.canceled && result.assets?.[0]) {
      const uri = result.assets[0].uri
      setProfilePhoto(uri)
      await AsyncStorage.setItem('nh_profile_photo', uri)
    }
  }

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

  const intents     = Array.isArray(profile.intent) ? profile.intent : []
  const locationStr = [profile.city, profile.state, profile.country].filter(Boolean).join(', ')
  const completion  = completionPct(profile)
  const cover       = coverColor(profile.avatar_seed)
  const avatar      = avatarColor(profile.avatar_seed)

  const firstPhoto = profile.photos?.[0] || profilePhoto

  return (
    <SafeAreaView style={s.root}>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* Avatar */}
        <View style={s.avatarSection}>
          <TouchableOpacity onPress={pickPhoto} activeOpacity={0.85}>
            {firstPhoto ? (
              <Image source={{ uri: firstPhoto }} style={[s.avatarPhoto, { backgroundColor: avatar }]} />
            ) : (
              <View style={[s.avatar, { backgroundColor: avatar }]}>
                <Text style={s.avatarInitial}>{(profile.name || '?')[0]}</Text>
              </View>
            )}
            {!!profile.is_verified && (
              <View style={s.verifiedBadge}>
                <Text style={s.verifiedText}>✓</Text>
              </View>
            )}
            <View style={s.cameraBtn}>
              <Ionicons name="camera" size={12} color="#fff" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Name / location / intents */}
        <View style={s.identity}>
          <Text style={s.name}>{profile.name}{profile.age ? `, ${profile.age}` : ''}</Text>
          {locationStr ? <Text style={s.location}>📍 {locationStr}</Text> : null}
          {intents.length > 0 && (
            <View style={s.intents}>
              {intents.map(id => INTENT_LABELS[id] ? (
                <View key={id} style={s.intentChip}>
                  <Text style={s.intentText}>{INTENT_LABELS[id]}</Text>
                </View>
              ) : null)}
            </View>
          )}
        </View>

        {/* Profile completion */}
        {completion < 100 && (
          <View style={s.completionCard}>
            <View style={s.completionTop}>
              <Text style={s.completionLabel}>Profile strength</Text>
              <Text style={s.completionPct}>{completion}%</Text>
            </View>
            <View style={s.completionTrack}>
              <View style={[s.completionFill, { width: `${completion}%` }]} />
            </View>
            <Text style={s.completionHint}>A complete profile gets 3× more matches</Text>
          </View>
        )}

        {/* Edit Profile */}
        <TouchableOpacity style={s.editBtn} onPress={() => router.push('/edit-profile')} activeOpacity={0.85}>
          <Ionicons name="create-outline" size={18} color="#fff" style={{ marginRight: 8 }} />
          <Text style={s.editBtnText}>Edit Profile</Text>
        </TouchableOpacity>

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

        {/* Developer: tier selector */}
        <View style={s.devCard}>
          <View style={s.devRow}>
            <Ionicons name="construct-outline" size={16} color={colors.fg3} style={{ marginRight: 8 }} />
            <Text style={s.devLabel}>Dev — Select Tier</Text>
          </View>
          {TIERS.map(t => (
            <TouchableOpacity
              key={t.id}
              style={[s.tierRow, tier === t.id && { borderColor: t.color, backgroundColor: `${t.color}18` }]}
              onPress={() => setTier(t.id)}
              activeOpacity={0.75}
            >
              <View style={{ flex: 1 }}>
                <Text style={[s.tierLabel, { color: tier === t.id ? t.color : colors.fg1 }]}>{t.label}</Text>
                <Text style={s.tierFeatures}>{t.features.join(' · ')}</Text>
              </View>
              <View style={s.tierRight}>
                <Text style={[s.tierPrice, { color: tier === t.id ? t.color : colors.fg3 }]}>{t.price}</Text>
                {tier === t.id && (
                  <Ionicons name="checkmark-circle" size={16} color={t.color} style={{ marginLeft: 6 }} />
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Sign Out */}
        <TouchableOpacity style={s.logoutRow} onPress={logout}>
          <Ionicons name="log-out-outline" size={18} color={colors.fg3} style={{ marginRight: 8 }} />
          <Text style={s.logoutText}>Sign out</Text>
        </TouchableOpacity>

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
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  scroll: { paddingBottom: 60 },

  topBar:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.card },
  topBarTitle: { fontSize: 18, fontWeight: '700', fontFamily: F.bold, color: colors.fg1 },
  topBarBtn:   { padding: 4 },

  avatarSection: { alignItems: 'center', paddingTop: 28, paddingBottom: 4 },
  avatar:        { width: 108, height: 108, borderRadius: 54, alignItems: 'center', justifyContent: 'center' },
  avatarPhoto:   { width: 108, height: 108, borderRadius: 54 },
  avatarInitial: { fontSize: 46, fontWeight: '700', fontFamily: F.bold, color: '#fff' },
  verifiedBadge: { position: 'absolute', bottom: 2, right: 2, width: 26, height: 26, borderRadius: 13, backgroundColor: colors.emerald, alignItems: 'center', justifyContent: 'center', borderWidth: 2.5, borderColor: colors.bg },
  verifiedText:  { color: '#fff', fontWeight: '700', fontFamily: F.bold, fontSize: 11 },
  cameraBtn:     { position: 'absolute', bottom: 2, left: 2, width: 26, height: 26, borderRadius: 13, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.bg },

  identity:   { alignItems: 'center', paddingHorizontal: 24, paddingTop: 14, paddingBottom: 18 },
  name:       { fontSize: 24, fontWeight: '700', fontFamily: F.bold, color: colors.fg1, marginBottom: 4 },
  location:   { fontSize: 14, fontFamily: F.regular, color: colors.fg3, marginBottom: 10 },
  intents:    { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
  intentChip: { backgroundColor: colors.primaryLight, borderRadius: 99, paddingHorizontal: 13, paddingVertical: 5 },
  intentText: { fontSize: 13, fontFamily: F.semibold, color: colors.primaryDark, fontWeight: '600' },

  completionCard:  { marginHorizontal: 20, marginBottom: 14, backgroundColor: colors.card, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: colors.border },
  completionTop:   { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  completionLabel: { fontSize: 13, fontWeight: '600', fontFamily: F.semibold, color: colors.fg2 },
  completionPct:   { fontSize: 13, fontWeight: '700', fontFamily: F.bold, color: colors.primary },
  completionTrack: { height: 5, backgroundColor: colors.border, borderRadius: 99, overflow: 'hidden', marginBottom: 8 },
  completionFill:  { height: 5, backgroundColor: colors.primary, borderRadius: 99 },
  completionHint:  { fontSize: 12, fontFamily: F.regular, color: colors.fg3 },

  editBtn:     { marginHorizontal: 20, marginBottom: 20, backgroundColor: colors.primary, borderRadius: 14, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', shadowColor: colors.primary, shadowOpacity: 0.35, shadowRadius: 12, elevation: 5 },
  editBtnText: { fontSize: 16, fontWeight: '700', fontFamily: F.bold, color: '#fff' },

  section:      { marginHorizontal: 20, marginBottom: 14, backgroundColor: colors.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: colors.border },
  sectionTitle: { fontSize: 11, fontWeight: '700', fontFamily: F.bold, color: colors.primary, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.8 },
  bio:          { fontSize: 15, fontFamily: F.regular, color: colors.fg2, lineHeight: 22 },
  detail:       { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  detailText:   { fontSize: 15, fontFamily: F.regular, color: colors.fg2, flex: 1 },
  tags:         { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag:          { backgroundColor: colors.primaryLight, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 5 },
  tagText:      { fontSize: 13, fontFamily: F.semibold, color: colors.primaryDark, fontWeight: '600' },

  devCard:      { marginHorizontal: 20, marginBottom: 8, backgroundColor: colors.card, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: colors.border },
  devRow:       { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  devLabel:     { fontSize: 13, fontWeight: '600', fontFamily: F.semibold, color: colors.fg3 },
  tierRow:      { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: colors.border, borderRadius: 10, padding: 10, marginBottom: 8 },
  tierLabel:    { fontSize: 14, fontWeight: '700', fontFamily: F.bold, marginBottom: 2 },
  tierFeatures: { fontSize: 11, fontFamily: F.regular, color: colors.fg3, lineHeight: 15 },
  tierRight:    { flexDirection: 'row', alignItems: 'center', marginLeft: 8 },
  tierPrice:    { fontSize: 12, fontWeight: '600', fontFamily: F.semibold },

  logoutRow:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 20, marginTop: 4 },
  logoutText:  { fontSize: 14, fontFamily: F.semibold, color: colors.fg3, fontWeight: '600' },
})
