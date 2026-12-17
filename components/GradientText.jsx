import { Text } from 'react-native'
import MaskedView from '@react-native-masked-view/masked-view'
import { LinearGradient } from 'expo-linear-gradient'
import { CARD_GRADIENT } from '../src/colors'

// Renders text filled with a gradient instead of a solid color, by using the
// text itself as an alpha mask over a LinearGradient.
export default function GradientText({ children, style, colors = CARD_GRADIENT, start = { x: 0, y: 0 }, end = { x: 1, y: 0 } }) {
  return (
    <MaskedView maskElement={<Text style={style}>{children}</Text>}>
      <LinearGradient colors={colors} start={start} end={end}>
        <Text style={[style, { opacity: 0 }]}>{children}</Text>
      </LinearGradient>
    </MaskedView>
  )
}
