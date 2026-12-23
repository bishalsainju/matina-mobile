import Svg, { Defs, LinearGradient, RadialGradient, Stop, Line } from 'react-native-svg'
import { View } from 'react-native'

// The PASS/dislike swipe stamp — a bold rounded X, built as a real vector
// (not a font glyph) so it can carry the same gradient + glass-sheen
// treatment as LikeIcon's gradient mode and DiamondStamp, instead of being
// visually a different species of "stamp".
export default function DislikeStamp({ size = 130, gradient = false, color = '#fff' }) {
  const strokeColor = gradient ? 'url(#dislikeGrad)' : color
  return (
    <View style={{ shadowColor: gradient ? '#8E0D22' : '#000', shadowOpacity: gradient ? 0.5 : 0.35, shadowRadius: gradient ? 24 : 12, shadowOffset: { width: 0, height: 8 }, elevation: 10 }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id="dislikeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="5%" stopColor="#E31C5F" />
            <Stop offset="100%" stopColor="#2B0713" />
          </LinearGradient>
          <RadialGradient id="dislikeShine" cx="32%" cy="24%" r="60%">
            <Stop offset="0%" stopColor="#fff" stopOpacity={0.75} />
            <Stop offset="100%" stopColor="#fff" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Line x1="22" y1="22" x2="78" y2="78" stroke={strokeColor} strokeWidth="15" strokeLinecap="round" />
        <Line x1="78" y1="22" x2="22" y2="78" stroke={strokeColor} strokeWidth="15" strokeLinecap="round" />
        {gradient && (
          <>
            <Line x1="22" y1="22" x2="78" y2="78" stroke="url(#dislikeShine)" strokeWidth="15" strokeLinecap="round" />
            <Line x1="78" y1="22" x2="22" y2="78" stroke="url(#dislikeShine)" strokeWidth="15" strokeLinecap="round" />
          </>
        )}
      </Svg>
    </View>
  )
}
