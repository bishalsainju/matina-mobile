import { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert, Image,
} from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useRouter } from 'expo-router'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { api } from '../../src/api'
import { F } from '../../src/fonts'
import SocialButtons from '../../src/SocialButtons'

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
      const { token } = await api.register({ name, email, password, age: 0 })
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
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" bounces={false}>

        {/* Gradient hero */}
        <LinearGradient
          colors={['#FF7A59', '#FF4D6D', '#C22A48']}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={s.hero}
        >
          <Image source={require('../../assets/logo-mark.png')} style={s.logoMark} />
          <Text style={s.logoText}>Matina</Text>
          <Text style={s.tagline}>— Start Your Journey —</Text>
        </LinearGradient>

        {/* Form card */}
        <View style={s.sheet}>
          <Text style={s.sheetTitle}>Create account</Text>

          <Text style={s.label}>Name</Text>
          <TextInput
            style={s.input}
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            placeholderTextColor="rgba(255,255,255,0.4)"
          />

          <Text style={s.label}>Email</Text>
          <TextInput
            style={s.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="you@example.com"
            placeholderTextColor="rgba(255,255,255,0.4)"
          />

          <Text style={s.label}>Password</Text>
          <TextInput
            style={s.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="••••••••"
            placeholderTextColor="rgba(255,255,255,0.4)"
          />

          <TouchableOpacity onPress={submit} disabled={loading} activeOpacity={0.85} style={{ opacity: loading ? 0.6 : 1 }}>
            <LinearGradient colors={['#FF7A59', '#FF4D6D', '#C22A48']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.btn}>
              <Text style={s.btnText}>{loading ? 'Creating account…' : 'Create account'}</Text>
            </LinearGradient>
          </TouchableOpacity>

          <SocialButtons onAuth={handleSocialAuth} loading={loading} />

          <TouchableOpacity onPress={() => router.back()} style={s.link}>
            <Text style={s.linkText}>Already have an account?{'  '}<Text style={s.linkBold}>Sign in</Text></Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0D1B2A' },

  hero: {
    paddingTop: 64, paddingBottom: 48,
    alignItems: 'center', gap: 8,
  },
  logoMark: { width: 68, height: 68, marginBottom: 4 },
  logoText: { fontSize: 34, fontWeight: '800', fontFamily: F.extrabold, color: '#fff', letterSpacing: 0.5 },
  tagline:  { fontSize: 13, fontFamily: F.regular, color: 'rgba(255,255,255,0.85)', letterSpacing: 0.8 },

  sheet:      { flex: 1, backgroundColor: '#0D1B2A', borderTopLeftRadius: 28, borderTopRightRadius: 28, marginTop: -24, padding: 28, paddingTop: 32 },
  sheetTitle: { fontSize: 24, fontWeight: '700', fontFamily: F.bold, color: '#fff', marginBottom: 24 },

  label: { fontSize: 13, fontWeight: '600', fontFamily: F.semibold, color: 'rgba(255,255,255,0.75)', marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 13, fontSize: 15,
    fontFamily: F.regular, color: '#fff',
    backgroundColor: 'rgba(255,255,255,0.04)', marginBottom: 16,
  },

  btn:     { borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 4, shadowColor: '#FF4D6D', shadowOpacity: 0.35, shadowRadius: 10, elevation: 4 },
  btnText: { color: '#fff', fontWeight: '700', fontFamily: F.bold, fontSize: 16 },

  link:     { marginTop: 22, alignItems: 'center' },
  linkText: { color: 'rgba(255,255,255,0.5)', fontSize: 14, fontFamily: F.regular },
  linkBold: { color: '#FF7A9E', fontWeight: '700', fontFamily: F.bold },
})
