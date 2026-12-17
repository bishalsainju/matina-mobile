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
  const router   = useRouter()
  const segments = useSegments()

  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_800ExtraBold,
  })

  // Re-reads the token fresh on every navigation (not just once on mount) so
  // this guard reflects reality — e.g. after sign-out clears it elsewhere —
  // instead of acting on a stale in-memory value and bouncing back and forth.
  useEffect(() => {
    if (!fontsLoaded) return
    AsyncStorage.getItem('nh_token').then(token => {
      const inAuth = segments[0] === '(auth)'
      if (!token && !inAuth) {
        router.replace('/(auth)/login')
      } else if (token && inAuth) {
        router.replace('/(tabs)/discover')
      }
    })
  }, [segments, fontsLoaded])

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
