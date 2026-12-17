import React, { useEffect, useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, ActivityIndicator, KeyboardAvoidingView,
  Platform, Alert,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { api } from '../src/api'
import { CARD_GRADIENT } from '../src/colors'
import { F } from '../src/fonts'
import PhotoGrid, { CLOUDINARY_CLOUD_NAME } from '../src/PhotoGrid'

const INTENT_OPTIONS = [
  { label: 'Friendship', value: 'friendship', icon: 'people' },
  { label: 'Dating',     value: 'dating',     icon: 'heart' },
  { label: 'Marriage',   value: 'marriage',   icon: 'diamond' },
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
const SECTION_ICONS = {
  'Photos': 'images-outline', 'What are you looking for?': 'heart-outline', 'About you': 'person-outline',
  'Height': 'resize-outline', 'Where do you live?': 'location-outline', 'Your roots': 'leaf-outline',
  'Lifestyle': 'sparkles-outline', 'Languages spoken': 'chatbubble-outline', 'Interests': 'star-outline', 'Preferences': 'options-outline',
}

function Section({ title, children }) {
  return (
    <View style={s.section}>
      <View style={s.sectionHead}>
        <Ionicons name={SECTION_ICONS[title]} size={13} color="#C22A48" />
        <Text style={s.sectionTitle}>{title}</Text>
      </View>
      <View style={s.card}>{children}</View>
    </View>
  )
}
function FieldLabel({ text }) { return <Text style={s.fieldLabel}>{text}</Text> }
function Divider() { return <View style={s.divider} /> }

function ChipWrap({ options, values = [], onChange, single = false, scroll = false }) {
  function toggle(val) {
    if (single) onChange(values.includes(val) ? [] : [val])
    else onChange(values.includes(val) ? values.filter(v => v !== val) : [...values, val])
  }
  const chips = options.map(opt => {
    const val   = typeof opt === 'string' ? opt : opt.value
    const label = typeof opt === 'string' ? opt : opt.label
    const icon  = typeof opt === 'object' ? opt.icon : undefined
    const active = values.includes(val)
    return (
      <TouchableOpacity key={val} onPress={() => toggle(val)} style={[s.chip, active && s.chipActive]}>
        {active && (
          <LinearGradient colors={['#E31C5F', '#8E0D22']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
        )}
        {active
          ? <Ionicons name="checkmark" size={13} color="#fff" style={{ marginRight: 4 }} />
          : icon && <Ionicons name={icon} size={13} color="rgba(255,255,255,0.75)" style={{ marginRight: 4 }} />}
        <Text style={[s.chipText, active && s.chipTextActive]}>{label}</Text>
      </TouchableOpacity>
    )
  })
  if (scroll) return <ScrollView horizontal showsHorizontalScrollIndicator={false}><View style={[s.chipRow, { paddingBottom: 2 }]}>{chips}</View></ScrollView>
  return <View style={s.chipRow}>{chips}</View>
}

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
        photos, intent, gender, bio,
        age: age !== '' ? parseInt(age, 10) : undefined,
        height, country, state: stateVal, city, hometown, religion, community,
        occupation, education, drinking, smoking, diet, languages, interests,
        show_me: showMe,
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

  if (loading) return (
    <SafeAreaView style={s.root}><ActivityIndicator size="large" color="#fff" style={{ marginTop: 40 }} /></SafeAreaView>
  )

  return (
    <SafeAreaView style={s.root}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.headerBtn} hitSlop={12}>
          <Ionicons name="chevron-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Edit Profile</Text>
        <TouchableOpacity onPress={handleSave} disabled={saving} hitSlop={12}>
          <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.saveBtnPill}>
            {saving ? <ActivityIndicator size="small" color="#fff" /> : <Text style={s.saveText}>Save</Text>}
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {error ? <View style={s.errorBanner}><Text style={s.errorText}>{error}</Text></View> : null}

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={s.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          <Section title="Photos">
            <PhotoGrid photos={photos} onChange={setPhotos} />
            {!CLOUDINARY_CLOUD_NAME && (
              <Text style={s.photoHint}>Add your Cloudinary credentials in edit-profile.jsx to enable permanent photo storage.</Text>
            )}
          </Section>

          <Section title="What are you looking for?">
            <ChipWrap options={INTENT_OPTIONS} values={intent} onChange={setIntent} />
          </Section>

          <Section title="About you">
            <FieldLabel text="Gender" />
            <ChipWrap options={GENDER_OPTIONS} values={gender ? [gender] : []} onChange={arr => setGender(arr[arr.length - 1] ?? null)} single />
            <Divider />
            <FieldLabel text="Age" />
            <TextInput style={s.input} placeholder="Your age" placeholderTextColor="rgba(255,255,255,0.4)" value={age} onChangeText={setAge} keyboardType="numeric" />
            <FieldLabel text="Bio" />
            <TextInput style={[s.input, s.bioInput]} placeholder="Tell people about yourself…" placeholderTextColor="rgba(255,255,255,0.4)" value={bio} onChangeText={t => setBio(t.slice(0, 500))} multiline maxLength={500} textAlignVertical="top" />
            <Text style={s.charCount}>{bio.length}/500</Text>
          </Section>

          <Section title="Height">
            <ChipWrap options={HEIGHT_OPTIONS} values={height ? [height] : []} onChange={arr => setHeight(arr[arr.length - 1] ?? null)} single scroll />
          </Section>

          <Section title="Where do you live?">
            <FieldLabel text="Country" />
            <ChipWrap options={COUNTRY_OPTIONS} values={country ? [country] : []} onChange={arr => setCountry(arr[arr.length - 1] ?? null)} single scroll />
            <Divider />
            <FieldLabel text="State / Province" />
            <TextInput style={s.input} placeholder="State or province" placeholderTextColor="rgba(255,255,255,0.4)" value={stateVal} onChangeText={setStateVal} />
            <FieldLabel text="City" />
            <TextInput style={s.input} placeholder="City" placeholderTextColor="rgba(255,255,255,0.4)" value={city} onChangeText={setCity} />
          </Section>

          <Section title="Your roots">
            <FieldLabel text="Hometown in Nepal" />
            <ChipWrap options={HOMETOWN_OPTIONS} values={hometown ? [hometown] : []} onChange={arr => setHometown(arr[arr.length - 1] ?? null)} single scroll />
            <Divider />
            <FieldLabel text="Religion" />
            <ChipWrap options={RELIGION_OPTIONS} values={religion ? [religion] : []} onChange={arr => setReligion(arr[arr.length - 1] ?? null)} single />
            <Divider />
            <FieldLabel text="Community / Caste" />
            <TextInput style={s.input} placeholder="e.g. Brahmin, Chhetri, Newar…" placeholderTextColor="rgba(255,255,255,0.4)" value={community} onChangeText={setCommunity} />
          </Section>

          <Section title="Lifestyle">
            <FieldLabel text="Occupation" />
            <TextInput style={s.input} placeholder="What do you do?" placeholderTextColor="rgba(255,255,255,0.4)" value={occupation} onChangeText={setOccupation} />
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

          <Section title="Languages spoken">
            <ChipWrap options={LANGUAGE_OPTIONS} values={languages} onChange={setLanguages} />
          </Section>

          <Section title="Interests">
            <ChipWrap options={INTEREST_OPTIONS} values={interests} onChange={setInterests} />
          </Section>

          <Section title="Preferences">
            <FieldLabel text="Show me" />
            <ChipWrap options={SHOW_ME_OPTIONS} values={showMe ? [showMe] : []} onChange={arr => setShowMe(arr[arr.length - 1] ?? null)} single />
            <Divider />
            <FieldLabel text="Age range" />
            <View style={s.ageRow}>
              <View style={{ flex: 1 }}>
                <Text style={s.ageRangeLabel}>Min</Text>
                <TextInput style={[s.input, { marginBottom: 0 }]} placeholder="18" placeholderTextColor="rgba(255,255,255,0.4)" value={preferredAgeMin} onChangeText={setPreferredAgeMin} keyboardType="numeric" />
              </View>
              <Text style={s.ageDash}>–</Text>
              <View style={{ flex: 1 }}>
                <Text style={s.ageRangeLabel}>Max</Text>
                <TextInput style={[s.input, { marginBottom: 0 }]} placeholder="99" placeholderTextColor="rgba(255,255,255,0.4)" value={preferredAgeMax} onChangeText={setPreferredAgeMax} keyboardType="numeric" />
              </View>
            </View>
          </Section>

          <TouchableOpacity onPress={handleSave} disabled={saving} style={{ opacity: saving ? 0.6 : 1, marginHorizontal: 16 }}>
            <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.saveBtn}>
              <Ionicons name="checkmark-circle" size={19} color="#fff" style={{ marginRight: 8 }} />
              <Text style={s.saveBtnText}>{saving ? 'Saving…' : 'Save Profile'}</Text>
            </LinearGradient>
          </TouchableOpacity>

          <View style={{ height: 32 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  root:         { flex: 1, backgroundColor: '#0D1B2A' },

  header:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 8, paddingRight: 16, paddingVertical: 12, backgroundColor: 'rgba(255,255,255,0.04)', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  headerBtn:    { paddingHorizontal: 8, paddingVertical: 4, alignItems: 'center' },
  headerTitle:  { fontSize: 17, fontWeight: '800', fontFamily: F.extrabold, color: '#fff', letterSpacing: -0.2 },
  saveBtnPill:  { borderRadius: 99, paddingHorizontal: 16, paddingVertical: 7, minWidth: 56, alignItems: 'center' },
  saveText:     { fontSize: 13.5, fontWeight: '700', fontFamily: F.bold, color: '#fff' },

  errorBanner:  { backgroundColor: 'rgba(214,66,91,0.15)', paddingHorizontal: 16, paddingVertical: 10 },
  errorText:    { color: '#FF4D6D', fontSize: 13, fontFamily: F.regular },

  scrollContent: { paddingHorizontal: 12, paddingTop: 12, paddingBottom: 100 },

  section:      { marginBottom: 12 },
  sectionHead:  { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8, marginLeft: 4 },
  sectionTitle: { fontSize: 11, fontWeight: '700', fontFamily: F.bold, color: '#C22A48', textTransform: 'uppercase', letterSpacing: 1 },
  card:         { backgroundColor: 'rgba(255,255,255,0.045)', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },

  fieldLabel:   { fontSize: 11.5, fontWeight: '700', fontFamily: F.bold, color: 'rgba(255,255,255,0.4)', marginBottom: 9, marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.6 },
  divider:      { height: 1, backgroundColor: 'rgba(255,255,255,0.08)', marginVertical: 16 },

  chipRow:      { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip:         { flexDirection: 'row', alignItems: 'center', borderRadius: 99, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', overflow: 'hidden' },
  chipActive:   { borderWidth: 0 },
  chipText:     { fontSize: 13, fontWeight: '500', color: 'rgba(255,255,255,0.75)' },
  chipTextActive: { color: '#fff', fontWeight: '700' },

  input:        { borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: '#fff', backgroundColor: 'rgba(255,255,255,0.04)', marginBottom: 10 },
  bioInput:     { height: 110, marginBottom: 4 },
  charCount:    { fontSize: 12, color: 'rgba(255,255,255,0.4)', textAlign: 'right', marginBottom: 4 },

  ageRow:       { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  ageRangeLabel:{ fontSize: 12, color: 'rgba(255,255,255,0.45)', marginBottom: 4 },
  ageDash:      { fontSize: 20, color: 'rgba(255,255,255,0.4)', paddingBottom: 11 },

  photoHint:    { fontSize: 12, color: 'rgba(255,255,255,0.45)', marginTop: 10, lineHeight: 16 },

  saveBtn:      { borderRadius: 16, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', shadowColor: '#FF4D6D', shadowOpacity: 0.4, shadowRadius: 16, elevation: 6 },
  saveBtnText:  { color: '#fff', fontSize: 16, fontWeight: '700', fontFamily: F.bold },
})
