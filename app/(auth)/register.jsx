import { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert,
} from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { BlurView } from 'expo-blur'
import { useRouter } from 'expo-router'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { api } from '../../src/api'
import { CARD_GRADIENT } from '../../src/colors'
import { F } from '../../src/fonts'
import SocialButtons from '../../src/SocialButtons'
import LikeIcon from '../../components/LikeIcon'

export default function Register() {
  const router = useRouter()
  const [name,     setName]     = useState('')
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [loading,  setLoading]  = useState(false)

  async function submit() {
    if (!name || !email || !password) return Alert.alert('Fill in all fields')
    setLoading(true)
    try {
      const { token } = await api.register({ name, email, password, age: 18 })
      await AsyncStorage.setItem('nh_token', token)
      router.replace({ pathname: '/onboarding', params: { name } })
    } catch (e) {
      Alert.alert('Registration failed', e.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleSocialAuth({ provider, token, name: socialName, email: socialEmail }) {
    setLoading(true)
    try {
      const res = await api.socialAuth({ provider, token, name: socialName, email: socialEmail })
      await AsyncStorage.setItem('nh_token', res.token)
      if (res.isNew) {
        router.replace({ pathname: '/onboarding', params: { name: res.name || socialName || '' } })
      } else {
        router.replace('/(tabs)/discover')
      }
    } catch (e) {
      Alert.alert('Sign-up failed', e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <View style={s.root}>
      <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" bounces={false}>

          <View style={s.hero}>
            <View style={s.logoShadow}>
              <LikeIcon size={68} gradient />
            </View>
            <Text style={s.logoText}>Matina</Text>
            <Text style={s.tagline}>— Start Your Journey —</Text>
          </View>

          {/* Glass form card */}
          <BlurView intensity={40} tint="dark" style={s.sheet}>
            <View style={s.sheetTint} />
            <Text style={s.sheetTitle}>Create account</Text>

            <Text style={s.label}>Name</Text>
            <View style={s.inputWrap}>
              <BlurView intensity={30} tint="light" style={StyleSheet.absoluteFill} />
              <View style={s.inputTint} />
              <TextInput
                style={s.input}
                value={name}
                onChangeText={setName}
                placeholder="Your name"
                placeholderTextColor="rgba(255,255,255,0.4)"
              />
            </View>

            <Text style={s.label}>Email</Text>
            <View style={s.inputWrap}>
              <BlurView intensity={30} tint="light" style={StyleSheet.absoluteFill} />
              <View style={s.inputTint} />
              <TextInput
                style={s.input}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                placeholder="you@example.com"
                placeholderTextColor="rgba(255,255,255,0.4)"
              />
            </View>

            <Text style={s.label}>Password</Text>
            <View style={s.inputWrap}>
              <BlurView intensity={30} tint="light" style={StyleSheet.absoluteFill} />
              <View style={s.inputTint} />
              <TextInput
                style={s.input}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                placeholder="••••••••"
                placeholderTextColor="rgba(255,255,255,0.4)"
              />
            </View>

            <TouchableOpacity onPress={submit} disabled={loading} activeOpacity={0.85} style={{ opacity: loading ? 0.6 : 1 }}>
              <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.btn}>
                <Text style={s.btnText}>{loading ? 'Creating account…' : 'Create account'}</Text>
              </LinearGradient>
            </TouchableOpacity>

            <SocialButtons onAuth={handleSocialAuth} loading={loading} />

            <TouchableOpacity onPress={() => router.back()} style={s.link}>
              <Text style={s.linkText}>Already have an account?{'  '}<Text style={s.linkBold}>Sign in</Text></Text>
            </TouchableOpacity>
          </BlurView>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0D1B2A' },

  hero: {
    paddingTop: 64, paddingBottom: 36,
    alignItems: 'center', gap: 8,
  },
  logoShadow: { marginBottom: 4, shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 8 },
  logoText: { fontSize: 34, fontWeight: '800', fontFamily: F.extrabold, color: '#fff', letterSpacing: 0.5 },
  tagline:  { fontSize: 13, fontFamily: F.regular, color: 'rgba(255,255,255,0.85)', letterSpacing: 0.8 },

  sheet:      { flex: 1, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 28, paddingTop: 32, overflow: 'hidden' },
  sheetTint:  { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(13,27,42,0.68)' },
  sheetTitle: { fontSize: 24, fontWeight: '700', fontFamily: F.bold, color: '#fff', marginBottom: 24 },

  label: { fontSize: 13, fontWeight: '600', fontFamily: F.semibold, color: 'rgba(255,255,255,0.75)', marginBottom: 6 },
  inputWrap: {
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', borderRadius: 12,
    marginBottom: 16, overflow: 'hidden',
  },
  inputTint: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,255,255,0.1)' },
  input: {
    paddingHorizontal: 14, paddingVertical: 13, fontSize: 15,
    fontFamily: F.regular, color: '#fff',
  },

  btn:     { borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 4, shadowColor: '#E31C5F', shadowOpacity: 0.4, shadowRadius: 10, elevation: 4 },
  btnText: { color: '#fff', fontWeight: '700', fontFamily: F.bold, fontSize: 16 },

  link:     { marginTop: 22, alignItems: 'center' },
  linkText: { color: 'rgba(255,255,255,0.5)', fontSize: 14, fontFamily: F.regular },
  linkBold: { color: '#FF7A9E', fontWeight: '700', fontFamily: F.bold },
})
