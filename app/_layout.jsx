import { useEffect, useState } from 'react'
import { View } from 'react-native'
import { Stack, useRouter, useSegments } from 'expo-router'
import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  Poppins_800ExtraBold,
} from '@expo-google-fonts/poppins'
import { colors } from '../src/colors'

export default function RootLayout() {
  const [ready, setReady] = useState(false)
  const [token, setToken] = useState(null)
  const router   = useRouter()
  const segments = useSegments()

  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_800ExtraBold,
  })

  useEffect(() => {
    AsyncStorage.getItem('nh_token').then(t => {
      setToken(t)
      setReady(true)
    })
  }, [])

  useEffect(() => {
    if (!ready || !fontsLoaded) return
    const inAuth = segments[0] === '(auth)'
    if (!token && !inAuth) {
      router.replace('/(auth)/login')
    } else if (token && inAuth) {
      router.replace('/(tabs)/discover')
    }
  }, [ready, token, segments, fontsLoaded])

  if (!fontsLoaded) return <View style={{ flex: 1, backgroundColor: colors.bg }} />

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="users/[id]" />
      <Stack.Screen name="chat" />
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="edit-profile" />
    </Stack>
  )
}
