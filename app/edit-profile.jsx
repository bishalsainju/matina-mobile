import React, { useEffect, useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, ActivityIndicator, KeyboardAvoidingView,
  Platform, Image, Alert,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import * as ImagePicker from 'expo-image-picker'
import { Ionicons } from '@expo/vector-icons'
import { api } from '../src/api'
import { colors } from '../src/colors'
import { F } from '../src/fonts'

// ─── Cloudinary config — fill in after creating a free account ───────────────
// https://cloudinary.com → Dashboard → Cloud name
// Settings → Upload → Upload presets → Add unsigned preset
const CLOUDINARY_CLOUD_NAME  = ''   // e.g. 'dxyz1234'
const CLOUDINARY_UPLOAD_PRESET = '' // e.g. 'nephearts_unsigned'
// ─────────────────────────────────────────────────────────────────────────────

const INTENT_OPTIONS = [
  { label: '🤝 Friendship', value: 'friendship' },
  { label: '💕 Dating',     value: 'dating' },
  { label: '💍 Marriage',   value: 'marriage' },
]
const GENDER_OPTIONS     = ['Man', 'Woman', 'Non-binary', 'Other']
const SHOW_ME_OPTIONS    = ['Everyone', 'Men', 'Women']
const HEIGHT_OPTIONS     = [
  "Under 5'0\"","5'0\"","5'1\"","5'2\"","5'3\"","5'4\"",
  "5'5\"","5'6\"","5'7\"","5'8\"","5'9\"","5'10\"","5'11\"","6'0\"","Over 6'0\"",
]
const COUNTRY_OPTIONS    = [
  'USA','Canada','Australia','UK','UAE','Qatar','Saudi Arabia',
  'Malaysia','Singapore','Japan','South Korea','Norway','Germany','Ireland','France','Other',
]
const HOMETOWN_OPTIONS   = [
  'Kathmandu','Pokhara','Lalitpur (Patan)','Bhaktapur','Biratnagar',
  'Chitwan','Butwal','Dharan','Hetauda','Janakpur','Nepalgunj',
  'Birgunj','Dhangadhi','Tulsipur','Outside Nepal',
]
const RELIGION_OPTIONS   = ['Hindu','Buddhist','Kirat','Christian','Muslim','Secular','Prefer not to say']
const EDUCATION_OPTIONS  = ["High School","Some College","Bachelor's","Master's","PhD","Trade-Vocational","Other"]
const DRINKING_OPTIONS   = ['Never','Socially','Regularly']
const SMOKING_OPTIONS    = ['Never','Occasionally','Regularly']
const DIET_OPTIONS       = ['Vegetarian','Vegan','Non-vegetarian','Halal','No preference']
const LANGUAGE_OPTIONS   = ['Nepali','Hindi','English','Maithili','Bhojpuri','Newari','Tamang','Gurung','Rai','Limbu']
const INTEREST_OPTIONS   = [
  'Hiking & Trekking','Yoga & Meditation','Nepali Cuisine','Traditional Music',
  'Photography','Travel','Fitness','Reading','Movies','Gaming','Cooking',
  'Art & Crafts','Dancing','Sports','Festivals & Culture','Volunteering',
  'Entrepreneurship','Tech & Science','Fashion','Spirituality','Pets',
  'Gardening','Writing','Podcasts','Poetry',
]

// ─── Photo grid ──────────────────────────────────────────────────────────────

function PhotoGrid({ photos, onChange }) {
  const [uploading, setUploading] = useState(null)

  async function pickPhoto(index) {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Allow access to your photo library to add pictures.')
      return
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    })
    if (result.canceled) return
    const uri = result.assets[0].uri

    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
      // No Cloudinary — store local URI as placeholder so UI works
      const updated = [...photos]
      updated[index] = uri
      onChange(updated)
      return
    }

    setUploading(index)
    try {
      const form = new FormData()
      form.append('file', { uri, type: 'image/jpeg', name: 'photo.jpg' })
      form.append('upload_preset', CLOUDINARY_UPLOAD_PRESET)
      const res  = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, { method: 'POST', body: form })
      const data = await res.json()
      if (!data.secure_url) throw new Error('Upload failed')
      const updated = [...photos]
      updated[index] = data.secure_url
      onChange(updated)
    } catch {
      Alert.alert('Upload failed', 'Could not upload photo. Check your Cloudinary credentials.')
    } finally {
      setUploading(null)
    }
  }

  function removePhoto(index) {
    const updated = [...photos]
    updated.splice(index, 1)
    onChange(updated)
  }

  const slots = Array.from({ length: 6 }, (_, i) => photos[i] ?? null)

  return (
    <View style={pg.grid}>
      {slots.map((uri, i) => (
        <View key={i} style={pg.slot}>
          {uri ? (
            <>
              <Image source={{ uri }} style={pg.image} />
              <TouchableOpacity style={pg.removeBtn} onPress={() => removePhoto(i)}>
                <Ionicons name="close-circle" size={22} color="#fff" />
              </TouchableOpacity>
              {i === 0 && <View style={pg.mainBadge}><Text style={pg.mainBadgeText}>Main</Text></View>}
            </>
          ) : (
            <TouchableOpacity
              style={[pg.addBtn, uploading === i && { opacity: 0.5 }]}
              onPress={() => pickPhoto(i)}
              disabled={uploading !== null}
            >
              {uploading === i
                ? <ActivityIndicator size="small" color={colors.fg3} />
                : <Ionicons name="add" size={28} color={colors.fg3} />}
            </TouchableOpacity>
          )}
        </View>
      ))}
    </View>
  )
}

const pg = StyleSheet.create({
  grid:          { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slot:          { width: '31%', aspectRatio: 3/4, borderRadius: 12, overflow: 'hidden', backgroundColor: colors.bg },
  image:         { width: '100%', height: '100%' },
  addBtn:        { flex: 1, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.border, borderRadius: 12, borderStyle: 'dashed' },
  removeBtn:     { position: 'absolute', top: 4, right: 4, shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 4, elevation: 4 },
  mainBadge:     { position: 'absolute', bottom: 6, left: 6, backgroundColor: colors.primary, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 3 },
  mainBadgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
})

// ─── Shared sub-components ───────────────────────────────────────────────────

function Section({ title, children }) {
  return (
    <View style={s.section}>
      <Text style={s.sectionTitle}>{title}</Text>
      <View style={s.card}>{children}</View>
    </View>
  )
}

function FieldLabel({ text }) {
  return <Text style={s.fieldLabel}>{text}</Text>
}

function Divider() {
  return <View style={s.divider} />
}

function ChipWrap({ options, values = [], onChange, single = false, scroll = false }) {
  function toggle(val) {
    if (single) {
      onChange(values.includes(val) ? [] : [val])
    } else {
      onChange(values.includes(val) ? values.filter(v => v !== val) : [...values, val])
    }
  }

  const chips = options.map(opt => {
    const val   = typeof opt === 'string' ? opt : opt.value
    const label = typeof opt === 'string' ? opt : opt.label
    const active = values.includes(val)
    return (
      <TouchableOpacity key={val} onPress={() => toggle(val)} style={[s.chip, active && s.chipActive]}>
        <Text style={[s.chipText, active && s.chipTextActive]}>{label}</Text>
      </TouchableOpacity>
    )
  })

  if (scroll) {
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={[s.chipRow, { paddingBottom: 2 }]}>{chips}</View>
      </ScrollView>
    )
  }
  return <View style={s.chipRow}>{chips}</View>
}

// ─── Main screen ─────────────────────────────────────────────────────────────

export default function EditProfileScreen() {
  const router = useRouter()

  const [loading, setLoading] = useState(true)
  const [saving,  setSaving]  = useState(false)
  const [error,   setError]   = useState(null)

  const [photos,          setPhotos]          = useState([])
  const [intent,          setIntent]          = useState([])
  const [gender,          setGender]          = useState(null)
  const [bio,             setBio]             = useState('')
  const [age,             setAge]             = useState('')
  const [height,          setHeight]          = useState(null)
  const [country,         setCountry]         = useState(null)
  const [stateVal,        setStateVal]        = useState('')
  const [city,            setCity]            = useState('')
  const [hometown,        setHometown]        = useState(null)
  const [religion,        setReligion]        = useState(null)
  const [community,       setCommunity]       = useState('')
  const [occupation,      setOccupation]      = useState('')
  const [education,       setEducation]       = useState(null)
  const [drinking,        setDrinking]        = useState(null)
  const [smoking,         setSmoking]         = useState(null)
  const [diet,            setDiet]            = useState(null)
  const [languages,       setLanguages]       = useState([])
  const [interests,       setInterests]       = useState([])
  const [showMe,          setShowMe]          = useState(null)
  const [preferredAgeMin, setPreferredAgeMin] = useState('')
  const [preferredAgeMax, setPreferredAgeMax] = useState('')

  useEffect(() => {
    api.me()
      .then(p => {
        setPhotos(Array.isArray(p.photos) ? p.photos : [])
        setIntent(Array.isArray(p.intent) ? p.intent : [])
        setGender(p.gender ?? null)
        setBio(p.bio ?? '')
        setAge(p.age != null ? String(p.age) : '')
        setHeight(p.height ?? null)
        setCountry(p.country ?? null)
        setStateVal(p.state ?? '')
        setCity(p.city ?? '')
        setHometown(p.hometown ?? null)
        setReligion(p.religion ?? null)
        setCommunity(p.community ?? '')
        setOccupation(p.occupation ?? '')
        setEducation(p.education ?? null)
        setDrinking(p.drinking ?? null)
        setSmoking(p.smoking ?? null)
        setDiet(p.diet ?? null)
        setLanguages(Array.isArray(p.languages) ? p.languages : [])
        setInterests(Array.isArray(p.interests) ? p.interests : [])
        setShowMe(p.show_me ?? null)
        setPreferredAgeMin(p.preferred_age_min != null ? String(p.preferred_age_min) : '')
        setPreferredAgeMax(p.preferred_age_max != null ? String(p.preferred_age_max) : '')
      })
      .catch(e => setError(e.message || 'Failed to load profile'))
      .finally(() => setLoading(false))
  }, [])

  async function handleSave() {
    setSaving(true)
    setError(null)
    try {
      const body = {
        photos,
        intent,
        gender,
        bio,
        age:              age !== '' ? parseInt(age, 10) : undefined,
        height,
        country,
        state:            stateVal,
        city,
        hometown,
        religion,
        community,
        occupation,
        education,
        drinking,
        smoking,
        diet,
        languages,
        interests,
        show_me:          showMe,
        preferred_age_min: preferredAgeMin !== '' ? parseInt(preferredAgeMin, 10) : undefined,
        preferred_age_max: preferredAgeMax !== '' ? parseInt(preferredAgeMax, 10) : undefined,
      }
      Object.keys(body).forEach(k => body[k] === undefined && delete body[k])
      await api.updateMe(body)
      router.back()
    } catch (err) {
      setError(err.message || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={s.root}>
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={s.root}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.headerBtn} hitSlop={12}>
          <Ionicons name="chevron-back" size={22} color={colors.fg2} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Edit Profile</Text>
        <TouchableOpacity onPress={handleSave} disabled={saving} style={s.headerBtn} hitSlop={12}>
          {saving
            ? <ActivityIndicator size="small" color={colors.primary} />
            : <Text style={s.saveText}>Save</Text>}
        </TouchableOpacity>
      </View>

      {error ? <View style={s.errorBanner}><Text style={s.errorText}>{error}</Text></View> : null}

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={s.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >

          {/* Photos */}
          <Section title="Photos">
            <PhotoGrid photos={photos} onChange={setPhotos} />
            {!CLOUDINARY_CLOUD_NAME && (
              <Text style={s.photoHint}>
                💡 Add your Cloudinary credentials in edit-profile.jsx to enable permanent photo storage.
              </Text>
            )}
          </Section>

          {/* What are you looking for */}
          <Section title="What are you looking for?">
            <ChipWrap options={INTENT_OPTIONS} values={intent} onChange={setIntent} />
          </Section>

          {/* About you */}
          <Section title="About you">
            <FieldLabel text="Gender" />
            <ChipWrap
              options={GENDER_OPTIONS}
              values={gender ? [gender] : []}
              onChange={arr => setGender(arr[arr.length - 1] ?? null)}
              single
            />
            <Divider />
            <FieldLabel text="Age" />
            <TextInput
              style={s.input}
              placeholder="Your age"
              placeholderTextColor={colors.fg3}
              value={age}
              onChangeText={setAge}
              keyboardType="numeric"
            />
            <FieldLabel text="Bio" />
            <TextInput
              style={[s.input, s.bioInput]}
              placeholder="Tell people about yourself…"
              placeholderTextColor={colors.fg3}
              value={bio}
              onChangeText={t => setBio(t.slice(0, 500))}
              multiline
              maxLength={500}
              textAlignVertical="top"
            />
            <Text style={s.charCount}>{bio.length}/500</Text>
          </Section>

          {/* Height */}
          <Section title="Height">
            <ChipWrap options={HEIGHT_OPTIONS} values={height ? [height] : []} onChange={arr => setHeight(arr[arr.length - 1] ?? null)} single scroll />
          </Section>

          {/* Where do you live */}
          <Section title="Where do you live?">
            <FieldLabel text="Country" />
            <ChipWrap options={COUNTRY_OPTIONS} values={country ? [country] : []} onChange={arr => setCountry(arr[arr.length - 1] ?? null)} single scroll />
            <Divider />
            <FieldLabel text="State / Province" />
            <TextInput style={s.input} placeholder="State or province" placeholderTextColor={colors.fg3} value={stateVal} onChangeText={setStateVal} />
            <FieldLabel text="City" />
            <TextInput style={s.input} placeholder="City" placeholderTextColor={colors.fg3} value={city} onChangeText={setCity} />
          </Section>

          {/* Roots */}
          <Section title="Your roots">
            <FieldLabel text="Hometown in Nepal" />
            <ChipWrap options={HOMETOWN_OPTIONS} values={hometown ? [hometown] : []} onChange={arr => setHometown(arr[arr.length - 1] ?? null)} single scroll />
            <Divider />
            <FieldLabel text="Religion" />
            <ChipWrap options={RELIGION_OPTIONS} values={religion ? [religion] : []} onChange={arr => setReligion(arr[arr.length - 1] ?? null)} single />
            <Divider />
            <FieldLabel text="Community / Caste" />
            <TextInput style={s.input} placeholder="e.g. Brahmin, Chhetri, Newar…" placeholderTextColor={colors.fg3} value={community} onChangeText={setCommunity} />
          </Section>

          {/* Lifestyle */}
          <Section title="Lifestyle">
            <FieldLabel text="Occupation" />
            <TextInput style={s.input} placeholder="What do you do?" placeholderTextColor={colors.fg3} value={occupation} onChangeText={setOccupation} />
            <FieldLabel text="Education" />
            <ChipWrap options={EDUCATION_OPTIONS} values={education ? [education] : []} onChange={arr => setEducation(arr[arr.length - 1] ?? null)} single scroll />
            <Divider />
            <FieldLabel text="Drinking" />
            <ChipWrap options={DRINKING_OPTIONS} values={drinking ? [drinking] : []} onChange={arr => setDrinking(arr[arr.length - 1] ?? null)} single />
            <Divider />
            <FieldLabel text="Smoking" />
            <ChipWrap options={SMOKING_OPTIONS} values={smoking ? [smoking] : []} onChange={arr => setSmoking(arr[arr.length - 1] ?? null)} single />
            <Divider />
            <FieldLabel text="Diet" />
            <ChipWrap options={DIET_OPTIONS} values={diet ? [diet] : []} onChange={arr => setDiet(arr[arr.length - 1] ?? null)} single />
          </Section>

          {/* Languages */}
          <Section title="Languages spoken">
            <ChipWrap options={LANGUAGE_OPTIONS} values={languages} onChange={setLanguages} />
          </Section>

          {/* Interests */}
          <Section title="Interests">
            <ChipWrap options={INTEREST_OPTIONS} values={interests} onChange={setInterests} />
          </Section>

          {/* Preferences (was "Who do you want to meet?") */}
          <Section title="Preferences">
            <FieldLabel text="Show me" />
            <ChipWrap options={SHOW_ME_OPTIONS} values={showMe ? [showMe] : []} onChange={arr => setShowMe(arr[arr.length - 1] ?? null)} single />
            <Divider />
            <FieldLabel text="Age range" />
            <View style={s.ageRow}>
              <View style={{ flex: 1 }}>
                <Text style={s.ageRangeLabel}>Min</Text>
                <TextInput style={[s.input, { marginBottom: 0 }]} placeholder="18" placeholderTextColor={colors.fg3} value={preferredAgeMin} onChangeText={setPreferredAgeMin} keyboardType="numeric" />
              </View>
              <Text style={s.ageDash}>–</Text>
              <View style={{ flex: 1 }}>
                <Text style={s.ageRangeLabel}>Max</Text>
                <TextInput style={[s.input, { marginBottom: 0 }]} placeholder="99" placeholderTextColor={colors.fg3} value={preferredAgeMax} onChangeText={setPreferredAgeMax} keyboardType="numeric" />
              </View>
            </View>
          </Section>

          {/* Save button at bottom */}
          <TouchableOpacity style={[s.saveBtn, saving && { opacity: 0.6 }]} onPress={handleSave} disabled={saving}>
            <Text style={s.saveBtnText}>{saving ? 'Saving…' : 'Save Profile'}</Text>
          </TouchableOpacity>

          <View style={{ height: 32 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  root:         { flex: 1, backgroundColor: colors.bg },

  header:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 8, paddingRight: 16, paddingVertical: 12, backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerBtn:    { paddingHorizontal: 8, paddingVertical: 4, alignItems: 'center' },
  headerTitle:  { fontSize: 17, fontWeight: '800', fontFamily: F.extrabold, color: colors.fg1 },
  saveText:     { fontSize: 16, fontWeight: '700', fontFamily: F.bold, color: colors.primary },

  errorBanner:  { backgroundColor: '#FEF2F2', paddingHorizontal: 16, paddingVertical: 10 },
  errorText:    { color: '#DC2626', fontSize: 13, fontFamily: F.regular },

  scrollContent: { paddingHorizontal: 12, paddingTop: 12 },

  section:      { marginBottom: 8 },
  sectionTitle: { fontSize: 11, fontWeight: '700', fontFamily: F.bold, color: colors.primary, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 5, marginLeft: 2 },
  card:         { backgroundColor: colors.card, borderRadius: 16, padding: 14 },

  fieldLabel:   { fontSize: 13, fontWeight: '600', fontFamily: F.semibold, color: colors.fg3, marginBottom: 8, marginTop: 4 },
  divider:      { height: 16 },

  chipRow:      { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip:         { borderRadius: 99, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.bg },
  chipActive:   { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText:     { fontSize: 13, fontWeight: '500', color: colors.fg2 },
  chipTextActive: { color: '#fff', fontWeight: '700' },

  input:        { borderWidth: 1.5, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15, color: colors.fg1, backgroundColor: colors.bg, marginBottom: 10 },
  bioInput:     { height: 110, marginBottom: 4 },
  charCount:    { fontSize: 12, color: colors.fg3, textAlign: 'right', marginBottom: 4 },

  ageRow:       { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  ageRangeLabel:{ fontSize: 12, color: colors.fg3, marginBottom: 4 },
  ageDash:      { fontSize: 20, color: colors.fg3, paddingBottom: 11 },

  photoHint:    { fontSize: 12, color: colors.fg3, marginTop: 10, lineHeight: 16 },

  saveBtn:      { backgroundColor: colors.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 4 },
  saveBtnText:  { color: '#fff', fontSize: 16, fontWeight: '700' },
})
