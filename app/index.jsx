import { useEffect, useState } from 'react'
import { View } from 'react-native'
import { Redirect } from 'expo-router'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { colors } from '../src/colors'

// Owns the initial auth-based redirect directly (rather than relying on a
// side-effect in the root layout) so there's no race to win and no path that
// can get stuck rendering nothing.
export default function Index() {
  const [checked, setChecked] = useState(false)
  const [hasToken, setHasToken] = useState(false)

  useEffect(() => {
    AsyncStorage.getItem('nh_token')
      .then(t => setHasToken(!!t))
      .catch(() => setHasToken(false))
      .finally(() => setChecked(true))
  }, [])

  if (!checked) return <View style={{ flex: 1, backgroundColor: colors.bg }} />

  return <Redirect href={hasToken ? '/(tabs)/discover' : '/(auth)/login'} />
}
