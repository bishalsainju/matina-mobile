import { useEffect, useState } from 'react'
import { Stack, useRouter, useSegments } from 'expo-router'
import AsyncStorage from '@react-native-async-storage/async-storage'

export default function RootLayout() {
  const [ready, setReady] = useState(false)
  const [token, setToken] = useState(null)
  const router   = useRouter()
  const segments = useSegments()

  useEffect(() => {
    AsyncStorage.getItem('nh_token').then(t => {
      setToken(t)
      setReady(true)
    })
  }, [])

  useEffect(() => {
    if (!ready) return
    const inAuth = segments[0] === '(auth)'
    if (!token && !inAuth) {
      router.replace('/(auth)/login')
    } else if (token && inAuth) {
      router.replace('/(tabs)/discover')
    }
  }, [ready, token, segments])

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="users/[id]" />
      <Stack.Screen name="chat" />
    </Stack>
  )
}
