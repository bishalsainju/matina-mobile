import { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert,
} from 'react-native'
import { useRouter } from 'expo-router'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { api } from '../../src/api'
import { colors } from '../../src/colors'

export default function Login() {
  const router = useRouter()
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [loading,  setLoading]  = useState(false)

  async function submit() {
    if (!email || !password) return Alert.alert('Fill in all fields')
    setLoading(true)
    try {
      const { token } = await api.login({ email, password })
      await AsyncStorage.setItem('nh_token', token)
      router.replace('/(tabs)/discover')
    } catch (e) {
      Alert.alert('Login failed', e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <Text style={s.logo}>NepHearts</Text>
        <Text style={s.tagline}>Where Nepali hearts connect</Text>

        <View style={s.card}>
          <Text style={s.label}>Email</Text>
          <TextInput
            style={s.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="you@example.com"
            placeholderTextColor={colors.fg3}
          />

          <Text style={s.label}>Password</Text>
          <TextInput
            style={s.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="••••••••"
            placeholderTextColor={colors.fg3}
          />

          <TouchableOpacity style={s.btn} onPress={submit} disabled={loading}>
            <Text style={s.btnText}>{loading ? 'Signing in…' : 'Sign in'}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push('/(auth)/register')} style={s.link}>
            <Text style={s.linkText}>No account? <Text style={s.linkBold}>Create one</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const s = StyleSheet.create({
  root:     { flex: 1, backgroundColor: colors.bg },
  scroll:   { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logo:     { fontWeight: '800', fontSize: 36, color: colors.primary, textAlign: 'center', marginBottom: 6 },
  tagline:  { fontSize: 14, color: colors.fg3, textAlign: 'center', marginBottom: 32 },
  card:     { backgroundColor: colors.card, borderRadius: 16, padding: 24, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 12, elevation: 3 },
  label:    { fontSize: 13, fontWeight: '600', color: colors.fg2, marginBottom: 6 },
  input:    { borderWidth: 1.5, borderColor: colors.border, borderRadius: 10, padding: 12, fontSize: 15, color: colors.fg1, marginBottom: 16 },
  btn:      { backgroundColor: colors.primary, borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 4 },
  btnText:  { color: '#fff', fontWeight: '700', fontSize: 16 },
  link:     { marginTop: 20, alignItems: 'center' },
  linkText: { color: colors.fg3, fontSize: 14 },
  linkBold: { color: colors.primary, fontWeight: '700' },
})
