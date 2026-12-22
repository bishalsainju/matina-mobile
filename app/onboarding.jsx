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

const TOTAL_STEPS = 5

// ─── Option lists ─────────────────────────────────────────────────────────────
const INTENT_OPTIONS = [
  { label: '🤝 Friendship', value: 'friendship' },
  { label: '💕 Dating',     value: 'dating' },
  { label: '💍 Marriage',   value: 'marriage' },
]
const GENDER_OPTIONS   = ['Man', 'Woman', 'Non-binary', 'Other']
const COUNTRY_OPTIONS  = [
  'USA', 'Canada', 'Australia', 'UK', 'UAE', 'Qatar', 'Saudi Arabia',
  'Malaysia', 'Singapore', 'Japan', 'South Korea', 'Norway', 'Germany', 'Ireland', 'Nepal', 'Other',
]
const HOMETOWN_OPTIONS = [
  'Kathmandu', 'Pokhara', 'Lalitpur (Patan)', 'Bhaktapur', 'Biratnagar',
  'Chitwan', 'Butwal', 'Dharan', 'Hetauda', 'Janakpur', 'Nepalgunj',
  'Birgunj', 'Dhangadhi', 'Outside Nepal',
]
const INTEREST_OPTIONS = [
  'Hiking & Trekking', 'Yoga & Meditation', 'Nepali Cuisine', 'Traditional Music',
  'Photography', 'Travel', 'Fitness', 'Reading', 'Movies', 'Gaming', 'Cooking',
  'Art & Crafts', 'Dancing', 'Sports', 'Festivals & Culture', 'Volunteering',
  'Entrepreneurship', 'Tech & Science', 'Fashion', 'Spirituality', 'Pets',
  'Gardening', 'Writing', 'Podcasts', 'Poetry',
]

// ─── Chip components ──────────────────────────────────────────────────────────
function Chip({ active, label, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} style={[c.chip, active && c.chipActive]}>
      {active && <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />}
      <Text style={[c.chipText, active && c.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  )
}

function Chips({ options, values, onChange, single }) {
  function toggle(val) {
    if (single) return onChange(values.includes(val) ? [] : [val])
    onChange(values.includes(val) ? values.filter(v => v !== val) : [...values, val])
  }
  return (
    <View style={c.chipWrap}>
      {options.map(opt => {
        const val   = typeof opt === 'string' ? opt : opt.value
        const label = typeof opt === 'string' ? opt : opt.label
        return <Chip key={val} active={values.includes(val)} label={label} onPress={() => toggle(val)} />
      })}
    </View>
  )
}

function HScroll({ options, values, onChange }) {
  function toggle(val) {
    onChange(values.includes(val) ? [] : [val])
  }
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={c.chipRow}>
        {options.map(val => (
          <Chip key={val} active={values.includes(val)} label={val} onPress={() => toggle(val)} />
        ))}
      </View>
    </ScrollView>
  )
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function Onboarding() {
  const router = useRouter()
  const { name } = useLocalSearchParams()

  const [step,    setStep]    = useState(1)
  const [saving,  setSaving]  = useState(false)

  // Step 1 — intent
  const [intent, setIntent] = useState([])

  // Step 2 — gender + age
  const [gender, setGender] = useState([])
  const [age,    setAge]    = useState('')

  // Step 3 — location
  const [country,  setCountry]  = useState([])
  const [city,     setCity]     = useState('')
  const [hometown, setHometown] = useState([])

  // Step 4 — bio
  const [bio, setBio] = useState('')

  // Step 5 — interests
  const [interests, setInterests] = useState([])

  function canProceed() {
    if (step === 1) return intent.length > 0
    if (step === 2) return gender.length > 0 && age.trim() !== ''
    if (step === 3) return country.length > 0
    if (step === 4) return true          // bio is optional
    if (step === 5) return interests.length >= 3
    return true
  }

  async function finish() {
    setSaving(true)
    try {
      await api.updateMe({
        intent,
        gender:   gender[0] ?? null,
        age:      parseInt(age, 10),
        country:  country[0]  ?? null,
        city:     city.trim() || null,
        hometown: hometown[0] ?? null,
        bio:      bio.trim()  || null,
        interests,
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
    if (step < TOTAL_STEPS) setStep(s => s + 1)
    else finish()
  }

  function back() {
    if (step > 1) setStep(s => s - 1)
  }

  const progress = step / TOTAL_STEPS

  return (
    <SafeAreaView style={s.root}>
      {/* Progress bar */}
      <View style={s.progressTrack}>
        <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[s.progressFill, { width: `${progress * 100}%` }]} />
      </View>

      {/* Step counter + back */}
      <View style={s.topRow}>
        {step > 1 ? (
          <TouchableOpacity onPress={back} hitSlop={12} style={s.backBtn}>
            <Ionicons name="chevron-back" size={22} color="#fff" />
          </TouchableOpacity>
        ) : <View style={s.backBtn} />}
        <Text style={s.stepCount}>{step} of {TOTAL_STEPS}</Text>
        <TouchableOpacity onPress={() => router.replace('/(tabs)/discover')} hitSlop={12} style={s.skipBtn}>
          <Text style={s.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={s.body}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >

          {/* ── Step 1: Intent ── */}
          {step === 1 && (
            <View>
              <Text style={s.greeting}>Welcome{name ? `, ${name.split(' ')[0]}` : ''}! 👋</Text>
              <Text style={s.question}>What are you looking for?</Text>
              <Text style={s.hint}>You can pick more than one.</Text>
              <Chips options={INTENT_OPTIONS} values={intent} onChange={setIntent} />
            </View>
          )}

          {/* ── Step 2: Gender + Age ── */}
          {step === 2 && (
            <View>
              <Text style={s.question}>Tell us about yourself</Text>
              <Text style={s.subLabel}>I am a…</Text>
              <Chips options={GENDER_OPTIONS} values={gender} onChange={setGender} single />
              <Text style={[s.subLabel, { marginTop: 24 }]}>My age</Text>
              <TextInput
                style={s.input}
                placeholder="e.g. 26"
                placeholderTextColor={'rgba(255,255,255,0.5)'}
                value={age}
                onChangeText={t => setAge(t.replace(/[^0-9]/g, ''))}
                keyboardType="numeric"
                maxLength={3}
              />
            </View>
          )}

          {/* ── Step 3: Location ── */}
          {step === 3 && (
            <View>
              <Text style={s.question}>Where are you based?</Text>
              <Text style={s.subLabel}>Country</Text>
              <HScroll options={COUNTRY_OPTIONS} values={country} onChange={setCountry} />
              <Text style={[s.subLabel, { marginTop: 20 }]}>City</Text>
              <TextInput
                style={s.input}
                placeholder="e.g. Dallas, London…"
                placeholderTextColor={'rgba(255,255,255,0.5)'}
                value={city}
                onChangeText={setCity}
              />
              <Text style={[s.subLabel, { marginTop: 4 }]}>Hometown in Nepal</Text>
              <HScroll options={HOMETOWN_OPTIONS} values={hometown} onChange={setHometown} />
            </View>
          )}

          {/* ── Step 4: Bio ── */}
          {step === 4 && (
            <View>
              <Text style={s.question}>Your story</Text>
              <Text style={s.hint}>A great bio gets 5× more matches. Keep it genuine!</Text>
              <TextInput
                style={[s.input, s.bioInput]}
                placeholder="Tell people who you are, what you love, what makes you you…"
                placeholderTextColor={'rgba(255,255,255,0.5)'}
                value={bio}
                onChangeText={t => setBio(t.slice(0, 500))}
                multiline
                textAlignVertical="top"
                maxLength={500}
              />
              <Text style={s.charCount}>{bio.length}/500</Text>
            </View>
          )}

          {/* ── Step 5: Interests ── */}
          {step === 5 && (
            <View>
              <Text style={s.question}>What are you into?</Text>
              <Text style={s.hint}>Pick at least 3 — they show up on your profile.</Text>
              <Chips options={INTEREST_OPTIONS} values={interests} onChange={setInterests} />
            </View>
          )}

        </ScrollView>
      </KeyboardAvoidingView>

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
              {saving ? 'Saving…' : step === TOTAL_STEPS ? 'Finish & Explore 🎉' : 'Continue'}
            </Text>
            {!saving && step < TOTAL_STEPS && (
              <Ionicons name="arrow-forward" size={18} color="#fff" style={{ marginLeft: 6 }} />
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0D1B2A' },

  progressTrack: { height: 5, backgroundColor: 'rgba(255,255,255,0.12)' },
  progressFill:  { height: 5, borderRadius: 99 },

  topRow:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12 },
  backBtn:  { width: 52, alignItems: 'flex-start' },
  stepCount:{ fontSize: 13, fontWeight: '600', fontFamily: F.semibold, color: 'rgba(255,255,255,0.5)' },
  skipBtn:  { width: 52, alignItems: 'flex-end' },
  skipText: { fontSize: 14, fontFamily: F.medium, color: 'rgba(255,255,255,0.5)', flexShrink: 0 },

  body: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 24 },

  greeting:  { fontSize: 28, fontWeight: '700', fontFamily: F.bold, color: '#fff', marginBottom: 6 },
  question:  { fontSize: 28, fontWeight: '700', fontFamily: F.bold, color: '#fff', marginBottom: 8 },
  hint:      { fontSize: 14, fontFamily: F.regular, color: 'rgba(255,255,255,0.5)', marginBottom: 20, lineHeight: 20 },
  subLabel:  { fontSize: 14, fontWeight: '600', fontFamily: F.semibold, color: 'rgba(255,255,255,0.75)', marginBottom: 10 },
  charCount: { fontSize: 12, fontFamily: F.regular, color: 'rgba(255,255,255,0.5)', textAlign: 'right', marginTop: 4 },

  input:    { borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.12)', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, fontSize: 16, fontFamily: F.regular, color: '#fff', backgroundColor: 'rgba(255,255,255,0.05)' },
  bioInput: { height: 160, textAlignVertical: 'top' },

  footer:      { padding: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.12)', backgroundColor: '#0D1B2A' },
  nextBtn:     { borderRadius: 14, paddingVertical: 16, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', shadowColor: '#E31C5F', shadowOpacity: 0.35, shadowRadius: 10, elevation: 4 },
  nextBtnDisabled: { opacity: 0.4 },
  nextBtnText: { fontSize: 16, fontWeight: '700', fontFamily: F.bold, color: '#fff' },
})

const c = StyleSheet.create({
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chipRow:  { flexDirection: 'row', gap: 10, paddingBottom: 4 },
  chip:     { borderRadius: 99, paddingHorizontal: 18, paddingVertical: 11, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.05)', overflow: 'hidden' },
  chipActive:     { borderColor: 'transparent' },
  chipText:       { fontSize: 15, fontFamily: F.medium, color: 'rgba(255,255,255,0.75)' },
  chipTextActive: { color: '#fff', fontFamily: F.semibold },
})
