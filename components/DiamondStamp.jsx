import Svg, { Defs, LinearGradient, RadialGradient, Stop, Polygon, Polyline } from 'react-native-svg'
import { View } from 'react-native'

export default function DiamondStamp({ size = 150 }) {
  return (
    <View style={{ shadowColor: '#E11354', shadowOpacity: 0.5, shadowRadius: 28, shadowOffset: { width: 0, height: 10 }, elevation: 12 }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id="facetL3" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#FFC9D6" stopOpacity={0.95} />
            <Stop offset="100%" stopColor="#E11354" stopOpacity={0.8} />
          </LinearGradient>
          <LinearGradient id="facetR3" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#FFE3EA" stopOpacity={0.9} />
            <Stop offset="100%" stopColor="#8E0D22" stopOpacity={0.75} />
          </LinearGradient>
          <LinearGradient id="top3" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#FFFFFF" />
            <Stop offset="100%" stopColor="#FFD6E0" />
          </LinearGradient>
          <RadialGradient id="glassSheen" cx="35%" cy="20%" r="60%">
            <Stop offset="0%" stopColor="#fff" stopOpacity={0.85} />
            <Stop offset="100%" stopColor="#fff" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Polygon points="18,30 50,30 50,96" fill="url(#facetL3)" />
        <Polygon points="50,30 82,30 50,96" fill="url(#facetR3)" />
        <Polygon points="18,30 34,8 50,30" fill="url(#top3)" />
        <Polygon points="50,30 66,8 82,30" fill="url(#top3)" opacity={0.85} />
        <Polygon points="34,8 66,8 50,30" fill="url(#top3)" opacity={0.95} />
        <Polygon points="18,30 82,30 50,96" fill="url(#glassSheen)" opacity={0.35} />
        <Polyline points="18,30 82,30" stroke="#fff" strokeOpacity={0.65} strokeWidth={1.2} />
        <Polyline points="50,30 50,96" stroke="#fff" strokeOpacity={0.45} strokeWidth={1} />
        <Polyline points="18,30 34,8" stroke="#fff" strokeOpacity={0.85} strokeWidth={1.5} />
        <Polyline points="50,30 66,8" stroke="#fff" strokeOpacity={0.85} strokeWidth={1.5} />
        <Polygon points="42,30 50,42 58,30" fill="#fff" opacity={0.65} />
        <Polygon points="38,4 42,10 38,16 34,10" fill="#fff" opacity={0.95} />
        <Polygon points="86,44 89,49 86,54 83,49" fill="#fff" opacity={0.8} />
        <Polygon points="14,60 17,65 14,70 11,65" fill="#fff" opacity={0.7} />
      </Svg>
    </View>
  )
}
