import { useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, KeyboardAvoidingView, Platform, Alert,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { BlurView } from 'expo-blur'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { api } from '../src/api'
import { CARD_GRADIENT } from '../src/colors'
import { F } from '../src/fonts'
import LikeIcon from '../components/LikeIcon'
import PhotoGrid, { CLOUDINARY_CLOUD_NAME } from '../src/PhotoGrid'

const STEPS = ['photos', 'intent', 'about', 'bio', 'location', 'roots', 'lifestyle', 'languages', 'interests', 'preferences']
const TOTAL_STEPS = STEPS.length

// ─── Option lists — identical values to Edit Profile, so onboarding and the
// edit screen always agree on what a field can be set to ────────────────────
const INTENT_OPTIONS    = [
  { label: 'Friendship', value: 'friendship', icon: 'people' },
  { label: 'Dating',     value: 'dating',     icon: 'heart' },
  { label: 'Marriage',   value: 'marriage',   icon: 'diamond' },
]
const GENDER_OPTIONS    = ['Man', 'Woman', 'Non-binary', 'Other']
const SHOW_ME_OPTIONS   = ['Everyone', 'Men', 'Women']
const HEIGHT_OPTIONS    = [
  "Under 5'0\"","5'0\"","5'1\"","5'2\"","5'3\"","5'4\"",
  "5'5\"","5'6\"","5'7\"","5'8\"","5'9\"","5'10\"","5'11\"","6'0\"","Over 6'0\"",
]
const COUNTRY_OPTIONS   = [
  'USA','Canada','Australia','UK','UAE','Qatar','Saudi Arabia',
  'Malaysia','Singapore','Japan','South Korea','Norway','Germany','Ireland','France','Other',
]
const HOMETOWN_OPTIONS  = [
  'Kathmandu','Pokhara','Lalitpur (Patan)','Bhaktapur','Biratnagar',
  'Chitwan','Butwal','Dharan','Hetauda','Janakpur','Nepalgunj',
  'Birgunj','Dhangadhi','Tulsipur','Outside Nepal',
]
const RELIGION_OPTIONS  = ['Hindu','Buddhist','Kirat','Christian','Muslim','Secular','Prefer not to say']
const EDUCATION_OPTIONS = ["High School","Some College","Bachelor's","Master's","PhD","Trade-Vocational","Other"]
const DRINKING_OPTIONS  = ['Never','Socially','Regularly']
const SMOKING_OPTIONS   = ['Never','Occasionally','Regularly']
const DIET_OPTIONS      = ['Vegetarian','Vegan','Non-vegetarian','Halal','No preference']
const LANGUAGE_OPTIONS  = ['Nepali','Hindi','English','Maithili','Bhojpuri','Newari','Tamang','Gurung','Rai','Limbu']
const INTEREST_OPTIONS  = [
  'Hiking & Trekking','Yoga & Meditation','Nepali Cuisine','Traditional Music',
  'Photography','Travel','Fitness','Reading','Movies','Gaming','Cooking',
  'Art & Crafts','Dancing','Sports','Festivals & Culture','Volunteering',
  'Entrepreneurship','Tech & Science','Fashion','Spirituality','Pets',
  'Gardening','Writing','Podcasts','Poetry',
]

// ─── Shared chip control — gradient-filled when active, scrollable or wrapped ─
function ChipWrap({ options, values = [], onChange, single = false, scroll = false }) {
  function toggle(val) {
    if (single) onChange(values.includes(val) ? [] : [val])
    else onChange(values.includes(val) ? values.filter(v => v !== val) : [...values, val])
  }
  const chips = options.map(opt => {
    const val    = typeof opt === 'string' ? opt : opt.value
    const label  = typeof opt === 'string' ? opt : opt.label
    const icon   = typeof opt === 'object' ? opt.icon : undefined
    const active = values.includes(val)
    return (
      <TouchableOpacity key={val} onPress={() => toggle(val)} style={[c.chip, active && c.chipActive]} activeOpacity={0.8}>
        {active && <LinearGradient colors={['#E31C5F', '#8E0D22']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />}
        {active
          ? <Ionicons name="checkmark" size={14} color="#fff" style={{ marginRight: 5 }} />
          : icon && <Ionicons name={icon} size={14} color="rgba(255,255,255,0.75)" style={{ marginRight: 5 }} />}
        <Text style={[c.chipText, active && c.chipTextActive]}>{label}</Text>
      </TouchableOpacity>
    )
  })
  if (scroll) return <ScrollView horizontal showsHorizontalScrollIndicator={false}><View style={[c.chipRow, { paddingBottom: 2 }]}>{chips}</View></ScrollView>
  return <View style={c.chipRow}>{chips}</View>
}

function FieldLabel({ text }) { return <Text style={s.subLabel}>{text}</Text> }
function Divider() { return <View style={s.divider} /> }

const STEP_META = {
  photos:      { icon: 'images-outline',      title: 'Show your best self',     hint: 'Profiles with photos get far more matches. Add at least one.' },
  intent:      { icon: 'heart-outline',       title: 'What are you looking for?', hint: 'You can pick more than one.' },
  about:       { icon: 'person-outline',      title: 'Tell us about yourself',  hint: null },
  bio:         { icon: 'create-outline',      title: 'Your story',             hint: 'A great bio gets 5× more matches. Keep it genuine!' },
  location:    { icon: 'location-outline',    title: 'Where are you based?',    hint: null },
  roots:       { icon: 'leaf-outline',        title: 'Your roots',             hint: 'Help people from your community find you.' },
  lifestyle:   { icon: 'sparkles-outline',    title: 'Lifestyle',               hint: null },
  languages:   { icon: 'chatbubble-outline',  title: 'Languages you speak',     hint: 'Select all that apply.' },
  interests:   { icon: 'star-outline',        title: 'What are you into?',      hint: 'Pick at least 3 — they show up on your profile.' },
  preferences: { icon: 'options-outline',     title: 'Who do you want to see?', hint: null },
}

export default function Onboarding() {
  const router = useRouter()
  const { name } = useLocalSearchParams()

  const [stepIndex, setStepIndex] = useState(0)
  const [saving,    setSaving]    = useState(false)
  const step = STEPS[stepIndex]

  const [photos,          setPhotos]          = useState([])
  const [intent,          setIntent]          = useState([])
  const [gender,          setGender]          = useState([])
  const [age,             setAge]             = useState('')
  const [height,          setHeight]          = useState([])
  const [bio,             setBio]             = useState('')
  const [country,         setCountry]         = useState([])
  const [stateVal,        setStateVal]        = useState('')
  const [city,            setCity]            = useState('')
  const [hometown,        setHometown]        = useState([])
  const [religion,        setReligion]        = useState([])
  const [community,       setCommunity]       = useState('')
  const [occupation,      setOccupation]      = useState('')
  const [education,       setEducation]       = useState([])
  const [drinking,        setDrinking]        = useState([])
  const [smoking,         setSmoking]         = useState([])
  const [diet,            setDiet]            = useState([])
  const [languages,       setLanguages]       = useState([])
  const [interests,       setInterests]       = useState([])
  const [showMe,          setShowMe]          = useState([])
  const [preferredAgeMin, setPreferredAgeMin] = useState('')
  const [preferredAgeMax, setPreferredAgeMax] = useState('')

  function canProceed() {
    if (step === 'intent')   return intent.length > 0
    if (step === 'about')    return gender.length > 0 && age.trim() !== ''
    if (step === 'location') return country.length > 0
    if (step === 'interests') return interests.length >= 3
    return true // photos, bio, roots, lifestyle, languages, preferences are optional
  }

  async function finish() {
    setSaving(true)
    try {
      await api.updateMe({
        photos, intent,
        gender:   gender[0] ?? null,
        age:      parseInt(age, 10),
        height:   height[0] ?? null,
        bio:      bio.trim() || null,
        country:  country[0] ?? null,
        state:    stateVal.trim() || null,
        city:     city.trim() || null,
        hometown: hometown[0] ?? null,
        religion: religion[0] ?? null,
        community: community.trim() || null,
        occupation: occupation.trim() || null,
        education: education[0] ?? null,
        drinking:  drinking[0] ?? null,
        smoking:   smoking[0] ?? null,
        diet:      diet[0] ?? null,
        languages,
        interests,
        show_me:  showMe[0] ?? null,
        preferred_age_min: preferredAgeMin !== '' ? parseInt(preferredAgeMin, 10) : undefined,
        preferred_age_max: preferredAgeMax !== '' ? parseInt(preferredAgeMax, 10) : undefined,
      })
      router.replace('/(tabs)/discover')
    } catch (e) {
      Alert.alert('Could not save profile', e.message)
    } finally {
      setSaving(false)
    }
  }

  function next() {
    if (!canProceed()) return
    if (stepIndex < TOTAL_STEPS - 1) setStepIndex(i => i + 1)
    else finish()
  }

  function back() {
    if (stepIndex > 0) setStepIndex(i => i - 1)
  }

  const meta = STEP_META[step]
  const progress = (stepIndex + 1) / TOTAL_STEPS

  return (
    <View style={s.root}>
      <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>

        {/* Top bar — brand mark, step counter, skip */}
        <View style={s.topRow}>
          {stepIndex > 0 ? (
            <TouchableOpacity onPress={back} hitSlop={12} style={s.sideBtn}>
              <Ionicons name="chevron-back" size={20} color="#fff" />
            </TouchableOpacity>
          ) : <View style={s.sideBtn} />}
          <View style={s.brandRow}>
            <LikeIcon size={16} color="#fff" />
            <Text style={s.stepCount}>{stepIndex + 1} of {TOTAL_STEPS}</Text>
          </View>
          <TouchableOpacity onPress={() => router.replace('/(tabs)/discover')} hitSlop={12} style={[s.sideBtn, { alignItems: 'flex-end' }]}>
            <Text style={s.skipText}>Skip</Text>
          </TouchableOpacity>
        </View>

        {/* Progress dots */}
        <View style={s.progressRow}>
          {STEPS.map((_, i) => (
            <View key={i} style={[s.progressDot, i <= stepIndex && s.progressDotActive]} />
          ))}
        </View>

        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <BlurView intensity={40} tint="dark" style={s.sheet}>
            <View style={s.sheetTint} />
            <ScrollView
              contentContainerStyle={s.body}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={s.titleRow}>
                <View style={s.titleIconWrap}><Ionicons name={meta.icon} size={16} color="#E31C5F" /></View>
                <Text style={s.question}>
                  {step === 'photos' && name ? `Welcome, ${name.split(' ')[0]}!` : meta.title}
                </Text>
              </View>
              {meta.hint && <Text style={s.hint}>{meta.hint}</Text>}

              {step === 'photos' && (
                <View>
                  <PhotoGrid photos={photos} onChange={setPhotos} />
                  {!CLOUDINARY_CLOUD_NAME && (
                    <Text style={s.smallHint}>Photo storage isn't configured yet — you can still continue and add photos later.</Text>
                  )}
                </View>
              )}

              {step === 'intent' && (
                <ChipWrap options={INTENT_OPTIONS} values={intent} onChange={setIntent} />
              )}

              {step === 'about' && (
                <View>
                  <FieldLabel text="I am a…" />
                  <ChipWrap options={GENDER_OPTIONS} values={gender} onChange={setGender} single />
                  <Divider />
                  <FieldLabel text="My age" />
                  <TextInput
                    style={s.input}
                    placeholder="e.g. 26"
                    placeholderTextColor="rgba(255,255,255,0.4)"
                    value={age}
                    onChangeText={t => setAge(t.replace(/[^0-9]/g, ''))}
                    keyboardType="numeric"
                    maxLength={3}
                  />
                  <FieldLabel text="Height" />
                  <ChipWrap options={HEIGHT_OPTIONS} values={height} onChange={setHeight} single scroll />
                </View>
              )}

              {step === 'bio' && (
                <View>
                  <TextInput
                    style={[s.input, s.bioInput]}
                    placeholder="Tell people who you are, what you love, what makes you you…"
                    placeholderTextColor="rgba(255,255,255,0.4)"
                    value={bio}
                    onChangeText={t => setBio(t.slice(0, 500))}
                    multiline
                    textAlignVertical="top"
                    maxLength={500}
                  />
                  <Text style={s.charCount}>{bio.length}/500</Text>
                </View>
              )}

              {step === 'location' && (
                <View>
                  <FieldLabel text="Country" />
                  <ChipWrap options={COUNTRY_OPTIONS} values={country} onChange={setCountry} single scroll />
                  <Divider />
                  <FieldLabel text="State / Province" />
                  <TextInput style={s.input} placeholder="State or province" placeholderTextColor="rgba(255,255,255,0.4)" value={stateVal} onChangeText={setStateVal} />
                  <FieldLabel text="City" />
                  <TextInput style={s.input} placeholder="e.g. Dallas, London…" placeholderTextColor="rgba(255,255,255,0.4)" value={city} onChangeText={setCity} />
                </View>
              )}

              {step === 'roots' && (
                <View>
                  <FieldLabel text="Hometown in Nepal" />
                  <ChipWrap options={HOMETOWN_OPTIONS} values={hometown} onChange={setHometown} single scroll />
                  <Divider />
                  <FieldLabel text="Religion" />
                  <ChipWrap options={RELIGION_OPTIONS} values={religion} onChange={setReligion} single />
                  <Divider />
                  <FieldLabel text="Community / Caste" />
                  <TextInput style={s.input} placeholder="e.g. Brahmin, Chhetri, Newar…" placeholderTextColor="rgba(255,255,255,0.4)" value={community} onChangeText={setCommunity} />
                </View>
              )}

              {step === 'lifestyle' && (
                <View>
                  <FieldLabel text="Occupation" />
                  <TextInput style={s.input} placeholder="What do you do?" placeholderTextColor="rgba(255,255,255,0.4)" value={occupation} onChangeText={setOccupation} />
                  <FieldLabel text="Education" />
                  <ChipWrap options={EDUCATION_OPTIONS} values={education} onChange={setEducation} single scroll />
                  <Divider />
                  <FieldLabel text="Drinking" />
                  <ChipWrap options={DRINKING_OPTIONS} values={drinking} onChange={setDrinking} single />
                  <Divider />
                  <FieldLabel text="Smoking" />
                  <ChipWrap options={SMOKING_OPTIONS} values={smoking} onChange={setSmoking} single />
                  <Divider />
                  <FieldLabel text="Diet" />
                  <ChipWrap options={DIET_OPTIONS} values={diet} onChange={setDiet} single />
                </View>
              )}

              {step === 'languages' && (
                <ChipWrap options={LANGUAGE_OPTIONS} values={languages} onChange={setLanguages} />
              )}

              {step === 'interests' && (
                <ChipWrap options={INTEREST_OPTIONS} values={interests} onChange={setInterests} />
              )}

              {step === 'preferences' && (
                <View>
                  <FieldLabel text="Show me" />
                  <ChipWrap options={SHOW_ME_OPTIONS} values={showMe} onChange={setShowMe} single />
                  <Divider />
                  <FieldLabel text="Preferred age range" />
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
                </View>
              )}

            </ScrollView>

            {/* Next / Finish button */}
            <View style={s.footer}>
              <TouchableOpacity
                onPress={next}
                disabled={saving}
                activeOpacity={0.85}
                style={!canProceed() && s.nextBtnDisabled}
              >
                <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.nextBtn}>
                  <Text style={s.nextBtnText}>
                    {saving ? 'Saving…' : stepIndex === TOTAL_STEPS - 1 ? 'Finish & Explore' : 'Continue'}
                  </Text>
                  {!saving && (
                    <Ionicons name={stepIndex === TOTAL_STEPS - 1 ? 'sparkles' : 'arrow-forward'} size={18} color="#fff" style={{ marginLeft: 6 }} />
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </BlurView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0D1B2A' },

  topRow:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 },
  sideBtn:   { width: 52 },
  brandRow:  { flexDirection: 'row', alignItems: 'center', gap: 7 },
  stepCount: { fontSize: 13, fontWeight: '600', fontFamily: F.semibold, color: 'rgba(255,255,255,0.85)' },
  skipText:  { fontSize: 14, fontFamily: F.medium, color: 'rgba(255,255,255,0.75)', flexShrink: 0 },

  progressRow:      { flexDirection: 'row', gap: 6, paddingHorizontal: 16, paddingBottom: 16 },
  progressDot:      { flex: 1, height: 4, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.22)' },
  progressDotActive:{ backgroundColor: '#fff' },

  sheet:      { flex: 1, borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: 'hidden' },
  sheetTint:  { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(13,27,42,0.7)' },

  body: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 24 },

  titleRow:        { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  titleIconWrap:   { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(227,28,95,0.18)', alignItems: 'center', justifyContent: 'center' },
  question:        { flex: 1, fontSize: 23, fontWeight: '700', fontFamily: F.bold, color: '#fff' },
  hint:            { fontSize: 14, fontFamily: F.regular, color: 'rgba(255,255,255,0.55)', marginBottom: 20, lineHeight: 20 },
  smallHint:       { fontSize: 12, fontFamily: F.regular, color: 'rgba(255,255,255,0.45)', marginTop: 10, lineHeight: 16 },

  subLabel:  { fontSize: 13, fontWeight: '600', fontFamily: F.semibold, color: 'rgba(255,255,255,0.7)', marginBottom: 10 },
  divider:   { height: 1, backgroundColor: 'rgba(255,255,255,0.1)', marginVertical: 18 },
  charCount: { fontSize: 12, fontFamily: F.regular, color: 'rgba(255,255,255,0.5)', textAlign: 'right', marginTop: 4 },

  input:    { borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.14)', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, fontSize: 16, fontFamily: F.regular, color: '#fff', backgroundColor: 'rgba(255,255,255,0.07)', marginBottom: 16 },
  bioInput: { height: 150, textAlignVertical: 'top' },

  ageRow:        { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  ageRangeLabel: { fontSize: 12, fontFamily: F.regular, color: 'rgba(255,255,255,0.5)', marginBottom: 4 },
  ageDash:       { fontSize: 20, color: 'rgba(255,255,255,0.4)', paddingBottom: 13 },

  footer:      { padding: 20, paddingTop: 14 },
  nextBtn:     { borderRadius: 14, paddingVertical: 16, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', shadowColor: '#E31C5F', shadowOpacity: 0.4, shadowRadius: 14, elevation: 6 },
  nextBtnDisabled: { opacity: 0.4 },
  nextBtnText: { fontSize: 16, fontWeight: '700', fontFamily: F.bold, color: '#fff' },
})

const c = StyleSheet.create({
  chipRow:        { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  chip:           { flexDirection: 'row', alignItems: 'center', borderRadius: 99, paddingHorizontal: 16, paddingVertical: 10, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.18)', overflow: 'hidden' },
  chipActive:     { borderWidth: 0 },
  chipText:       { fontSize: 14, fontFamily: F.medium, color: 'rgba(255,255,255,0.8)' },
  chipTextActive: { color: '#fff', fontFamily: F.semibold },
})
