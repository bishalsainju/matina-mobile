import { View } from 'react-native'
import { colors } from '../src/colors'

// Root layout's auth-check effect owns navigation from here (to login or to
// discover, depending on whether a token is stored) — this screen only needs
// to render a blank frame while that check runs, not force a destination.
export default function Index() {
  return <View style={{ flex: 1, backgroundColor: colors.bg }} />
}
