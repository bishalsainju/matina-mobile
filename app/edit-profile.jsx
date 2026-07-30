import React, { useEffect, useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { api } from '../../src/api'
import { colors } from '../../src/colors'

// ─── Option lists ────────────────────────────────────────────────────────────

const INTENT_OPTIONS = [
  { label: '🤝 Friendship', value: 'friendship' },
  { label: '💕 Dating',     value: 'dating' },
  { label: '💍 Marriage',   value: 'marriage' },
]

const GENDER_OPTIONS = ['Man', 'Woman', 'Non-binary', 'Other']

const INTERESTED_IN_OPTIONS = [
  { label: 'Men',              value: 'Men' },
  { label: 'Women',            value: 'Women' },
  { label: 'Non-binary people', value: 'Non-binary people' },
  { label: 'Everyone',         value: 'Everyone' },
]

const HEIGHT_OPTIONS = [
  "Under 5'0\"",
  "5'0\"", "5'1\"", "5'2\"", "5'3\"", "5'4\"",
  "5'5\"", "5'6\"", "5'7\"", "5'8\"", "5'9\"",
  "5'10\"", "5'11\"", "6'0\"",
  "Over 6'0\"",
]

const COUNTRY_OPTIONS = [
  'USA', 'Canada', 'Australia', 'UK', 'UAE', 'Qatar', 'Saudi Arabia',
  'Malaysia', 'Singapore', 'Japan', 'South Korea', 'Norway', 'Germany',
  'Ireland', 'France', 'Other',
]

const HOMETOWN_OPTIONS = [
  'Kathmandu', 'Pokhara', 'Lalitpur (Patan)', 'Bhaktapur', 'Biratnagar',
  'Chitwan', 'Butwal', 'Dharan', 'Hetauda', 'Janakpur', 'Nepalgunj',
  'Birgunj', 'Dhangadhi', 'Tulsipur', 'Outside Nepal',
]

const RELIGION_OPTIONS = [
  'Hindu', 'Buddhist', 'Kirat', 'Christian', 'Muslim', 'Secular',
  'Prefer not to say',
]

const EDUCATION_OPTIONS = [
  'High School', 'Some College', "Bachelor's", "Master's", 'PhD',
  'Trade-Vocational', 'Other',
]

const DRINKING_OPTIONS = ['Never', 'Socially', 'Regularly']
const SMOKING_OPTIONS  = ['Never', 'Occasionally', 'Regularly']
const DIET_OPTIONS     = ['Vegetarian', 'Vegan', 'Non-vegetarian', 'Halal', 'No preference']

const LANGUAGE_OPTIONS = [
  'Nepali', 'Hindi', 'English', 'Maithili', 'Bhojpuri',
  'Newari', 'Tamang', 'Gurung', 'Rai', 'Limbu',
]

const INTEREST_OPTIONS = [
  'Hiking & Trekking', 'Yoga & Meditation', 'Nepali Cuisine',
  'Traditional Music', 'Photography', 'Travel', 'Fitness', 'Reading',
  'Movies', 'Gaming', 'Cooking', 'Art & Crafts', 'Dancing', 'Sports',
  'Festivals & Culture', 'Volunteering', 'Entrepreneurship',
  'Tech & Science', 'Fashion', 'Spirituality', 'Pets', 'Gardening',
  'Writing', 'Podcasts', 'Poetry',
]

const SHOW_ME_OPTIONS = ['Everyone', 'Men', 'Women']

// ─── Sub-components ──────────────────────────────────────────────────────────

function SectionHeader({ title }) {
  return <Text style={s.sectionHeader}>{title.toUpperCase()}</Text>
}

function Card({ children, style }) {
  return <View style={[s.card, style]}>{children}</View>
}

function Label({ text }) {
  return <Text style={s.label}>{text}</Text>
}

/** Single-select chip row */
function ChipRow({ options, value, onChange, scroll = false }) {
  const chips = options.map((opt) => {
    const val   = typeof opt === 'string' ? opt : opt.value
    const label = typeof opt === 'string' ? opt : opt.label
    const active = value === val
    return (
      <TouchableOpacity
        key={val}
        onPress={() => onChange(active ? null : val)}
        style={[s.chip, active && s.chipActive]}
      >
        <Text style={[s.chipText, active && s.chipTextActive]}>{label}</Text>
      </TouchableOpacity>
    )
  })

  if (scroll) {
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.chipScroll}>
        <View style={s.chipRow}>{chips}</View>
      </ScrollView>
    )
  }
  return <View style={s.chipWrap}>{chips}</View>
}

/** Multi-select chip grid */
function ChipGrid({ options, values = [], onChange }) {
  function toggle(val) {
    if (values.includes(val)) {
      onChange(values.filter((v) => v !== val))
    } else {
      onChange([...values, val])
    }
  }

  return (
    <View style={s.chipWrap}>
      {options.map((opt) => {
        const val   = typeof opt === 'string' ? opt : opt.value
        const label = typeof opt === 'string' ? opt : opt.label
        const active = values.includes(val)
        return (
          <TouchableOpacity
            key={val}
            onPress={() => toggle(val)}
            style={[s.chip, active && s.chipActive]}
          >
            <Text style={[s.chipText, active && s.chipTextActive]}>{label}</Text>
          </TouchableOpacity>
        )
      })}
    </View>
  )
}

// ─── Main screen ─────────────────────────────────────────────────────────────

export default function EditProfileScreen() {
  const router = useRouter()

  const [loading, setSaving_] = useState(true)  // initial load
  const [saving,  setSaving]  = useState(false)
  const [error,   setError]   = useState(null)

  // form state
  const [intent,          setIntent]          = useState([])
  const [gender,          setGender]          = useState(null)
  const [interestedIn,    setInterestedIn]     = useState(null)
  const [bio,             setBio]             = useState('')
  const [age,             setAge]             = useState('')
  const [height,          setHeight]          = useState(null)
  const [country,         setCountry]         = useState(null)
  const [state,           setState_]          = useState('')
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
      .then((profile) => {
        setIntent(Array.isArray(profile.intent) ? profile.intent : [])
        setGender(profile.gender ?? null)
        setInterestedIn(profile.interested_in ?? null)
        setBio(profile.bio ?? '')
        setAge(profile.age != null ? String(profile.age) : '')
        setHeight(profile.height ?? null)
        setCountry(profile.country ?? null)
        setState_(profile.state ?? '')
        setCity(profile.city ?? '')
        setHometown(profile.hometown ?? null)
        setReligion(profile.religion ?? null)
        setCommunity(profile.community ?? '')
        setOccupation(profile.occupation ?? '')
        setEducation(profile.education ?? null)
        setDrinking(profile.drinking ?? null)
        setSmoking(profile.smoking ?? null)
        setDiet(profile.diet ?? null)
        setLanguages(Array.isArray(profile.languages) ? profile.languages : [])
        setInterests(Array.isArray(profile.interests) ? profile.interests : [])
        setShowMe(profile.show_me ?? null)
        setPreferredAgeMin(profile.preferred_age_min != null ? String(profile.preferred_age_min) : '')
        setPreferredAgeMax(profile.preferred_age_max != null ? String(profile.preferred_age_max) : '')
      })
      .catch((err) => setError(err.message || 'Failed to load profile'))
      .finally(() => setSaving_(false))
  }, [])

  async function handleSave() {
    setSaving(true)
    setError(null)
    try {
      const body = {
        intent,
        gender,
        interested_in:    interestedIn,
        bio,
        age:              age !== '' ? parseInt(age, 10) : undefined,
        height,
        country,
        state,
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
      // strip undefined keys
      Object.keys(body).forEach((k) => body[k] === undefined && delete body[k])

      await api.updateMe(body)
      router.back()
    } catch (err) {
      setError(err.message || 'Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={s.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={s.root}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={8}>
          <Text style={s.backBtn}>← Back</Text>
        </TouchableOpacity>
        <Text style={s.headerTitle}>Edit Profile</Text>
        <TouchableOpacity onPress={handleSave} disabled={saving} hitSlop={8}>
          <Text style={[s.saveBtn, saving && s.saveBtnDisabled]}>
            {saving ? 'Saving…' : 'Save'}
          </Text>
        </TouchableOpacity>
      </View>

      {error ? <Text style={s.errorText}>{error}</Text> : null}

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Intent */}
        <SectionHeader title="What are you looking for?" />
        <Card>
          <ChipGrid
            options={INTENT_OPTIONS}
            values={intent}
            onChange={setIntent}
          />
        </Card>

        {/* 2. About you */}
        <SectionHeader title="About you" />
        <Card>
          <Label text="Gender" />
          <ChipGrid
            options={GENDER_OPTIONS}
            values={gender ? [gender] : []}
            onChange={(arr) => setGender(arr[arr.length - 1] ?? null)}
          />
          <View style={s.divider} />
          <Label text="Interested in" />
          <ChipGrid
            options={INTERESTED_IN_OPTIONS}
            values={interestedIn ? [interestedIn] : []}
            onChange={(arr) => setInterestedIn(arr[arr.length - 1] ?? null)}
          />
        </Card>

        {/* 3. Your story */}
        <SectionHeader title="Your story" />
        <Card>
          <Label text="Bio" />
          <TextInput
            style={[s.input, s.bioInput]}
            placeholder="Tell people about yourself…"
            placeholderTextColor={colors.fg3}
            value={bio}
            onChangeText={(t) => setBio(t.slice(0, 500))}
            multiline
            maxLength={500}
            textAlignVertical="top"
          />
          <Text style={s.charCount}>{bio.length}/500</Text>
        </Card>

        {/* 4. Age & Height */}
        <SectionHeader title="Age & Height" />
        <Card>
          <Label text="Age" />
          <TextInput
            style={s.input}
            placeholder="Your age"
            placeholderTextColor={colors.fg3}
            value={age}
            onChangeText={setAge}
            keyboardType="numeric"
          />
          <Label text="Height" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.chipScroll}>
            <View style={s.chipRow}>
              {HEIGHT_OPTIONS.map((h) => {
                const active = height === h
                return (
                  <TouchableOpacity
                    key={h}
                    onPress={() => setHeight(active ? null : h)}
                    style={[s.chip, active && s.chipActive]}
                  >
                    <Text style={[s.chipText, active && s.chipTextActive]}>{h}</Text>
                  </TouchableOpacity>
                )
              })}
            </View>
          </ScrollView>
        </Card>

        {/* 5. Where do you live? */}
        <SectionHeader title="Where do you live?" />
        <Card>
          <Label text="Country" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.chipScroll}>
            <View style={s.chipRow}>
              {COUNTRY_OPTIONS.map((c) => {
                const active = country === c
                return (
                  <TouchableOpacity
                    key={c}
                    onPress={() => setCountry(active ? null : c)}
                    style={[s.chip, active && s.chipActive]}
                  >
                    <Text style={[s.chipText, active && s.chipTextActive]}>{c}</Text>
                  </TouchableOpacity>
                )
              })}
            </View>
          </ScrollView>
          <Label text="State / Province" />
          <TextInput
            style={s.input}
            placeholder="State or province"
            placeholderTextColor={colors.fg3}
            value={state}
            onChangeText={setState_}
          />
          <Label text="City" />
          <TextInput
            style={s.input}
            placeholder="City"
            placeholderTextColor={colors.fg3}
            value={city}
            onChangeText={setCity}
          />
        </Card>

        {/* 6. Your roots */}
        <SectionHeader title="Your roots" />
        <Card>
          <Label text="Hometown" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.chipScroll}>
            <View style={s.chipRow}>
              {HOMETOWN_OPTIONS.map((h) => {
                const active = hometown === h
                return (
                  <TouchableOpacity
                    key={h}
                    onPress={() => setHometown(active ? null : h)}
                    style={[s.chip, active && s.chipActive]}
                  >
                    <Text style={[s.chipText, active && s.chipTextActive]}>{h}</Text>
                  </TouchableOpacity>
                )
              })}
            </View>
          </ScrollView>
          <View style={s.divider} />
          <Label text="Religion" />
          <ChipRow
            options={RELIGION_OPTIONS}
            value={religion}
            onChange={setReligion}
          />
        </Card>

        {/* 7. Community */}
        <SectionHeader title="Community" />
        <Card>
          <Label text="Community / Caste" />
          <TextInput
            style={s.input}
            placeholder="e.g. Brahmin, Chhetri, Newar…"
            placeholderTextColor={colors.fg3}
            value={community}
            onChangeText={setCommunity}
          />
        </Card>

        {/* 8. Lifestyle */}
        <SectionHeader title="Lifestyle" />
        <Card>
          <Label text="Occupation" />
          <TextInput
            style={s.input}
            placeholder="What do you do?"
            placeholderTextColor={colors.fg3}
            value={occupation}
            onChangeText={setOccupation}
          />
          <Label text="Education" />
          <ChipRow
            options={EDUCATION_OPTIONS}
            value={education}
            onChange={setEducation}
          />
          <View style={s.divider} />
          <Label text="Drinking" />
          <ChipRow
            options={DRINKING_OPTIONS}
            value={drinking}
            onChange={setDrinking}
          />
          <View style={s.divider} />
          <Label text="Smoking" />
          <ChipRow
            options={SMOKING_OPTIONS}
            value={smoking}
            onChange={setSmoking}
          />
          <View style={s.divider} />
          <Label text="Diet" />
          <ChipRow
            options={DIET_OPTIONS}
            value={diet}
            onChange={setDiet}
          />
        </Card>

        {/* 9. Languages */}
        <SectionHeader title="Languages spoken" />
        <Card>
          <ChipGrid
            options={LANGUAGE_OPTIONS}
            values={languages}
            onChange={setLanguages}
          />
        </Card>

        {/* 10. Interests */}
        <SectionHeader title="Interests" />
        <Card>
          <ChipGrid
            options={INTEREST_OPTIONS}
            values={interests}
            onChange={setInterests}
          />
        </Card>

        {/* 11. Who do you want to meet? */}
        <SectionHeader title="Who do you want to meet?" />
        <Card>
          <Label text="Show me" />
          <ChipRow
            options={SHOW_ME_OPTIONS}
            value={showMe}
            onChange={setShowMe}
          />
          <View style={s.divider} />
          <Label text="Age range" />
          <View style={s.ageRangeRow}>
            <View style={s.ageRangeField}>
              <Text style={s.ageRangeLabel}>Min age</Text>
              <TextInput
                style={[s.input, s.ageInput]}
                placeholder="18"
                placeholderTextColor={colors.fg3}
                value={preferredAgeMin}
                onChangeText={setPreferredAgeMin}
                keyboardType="numeric"
              />
            </View>
            <Text style={s.ageRangeDash}>–</Text>
            <View style={s.ageRangeField}>
              <Text style={s.ageRangeLabel}>Max age</Text>
              <TextInput
                style={[s.input, s.ageInput]}
                placeholder="99"
                placeholderTextColor={colors.fg3}
                value={preferredAgeMax}
                onChangeText={setPreferredAgeMax}
                keyboardType="numeric"
              />
            </View>
          </View>
        </Card>

        <View style={s.bottomPad} />
      </ScrollView>
    </SafeAreaView>
  )
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.bg,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.card,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.fg1,
  },
  backBtn: {
    fontSize: 15,
    color: colors.fg2,
  },
  saveBtn: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  saveBtnDisabled: {
    opacity: 0.5,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 13,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FEF2F2',
  },

  // Scroll
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 18,
  },
  bottomPad: {
    height: 40,
  },

  // Section header
  sectionHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.fg3,
    marginBottom: 8,
    letterSpacing: 0.5,
  },

  // Card
  card: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
  },

  // Label
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.fg3,
    marginBottom: 6,
  },

  // Divider
  divider: {
    height: 12,
  },

  // Chips
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chipScroll: {
    marginBottom: 4,
  },
  chip: {
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 13,
    color: colors.fg2,
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  // TextInput
  input: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.fg1,
    backgroundColor: colors.card,
    marginBottom: 10,
  },
  bioInput: {
    height: 110,
    marginBottom: 4,
  },
  charCount: {
    fontSize: 12,
    color: colors.fg3,
    textAlign: 'right',
    marginBottom: 4,
  },

  // Age range
  ageRangeRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  ageRangeField: {
    flex: 1,
  },
  ageRangeLabel: {
    fontSize: 12,
    color: colors.fg3,
    marginBottom: 4,
  },
  ageInput: {
    marginBottom: 0,
  },
  ageRangeDash: {
    fontSize: 18,
    color: colors.fg3,
    paddingBottom: 10,
  },
})
