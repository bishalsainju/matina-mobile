import { useEffect, useRef } from 'react'
import { Tabs } from 'expo-router'
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { BlurView } from 'expo-blur'
import { LinearGradient } from 'expo-linear-gradient'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import LikeIcon from '../../components/LikeIcon'

const ACTIVE_COLOR   = '#FF4D6D'
const INACTIVE_COLOR = 'rgba(255,255,255,0.8)'
const BAR_RADIUS      = 24

// Per-route label + icon. Kept out of Tabs.Screen options so the bar can stay
// a single fully-custom component — no default BottomTabBar underneath, so
// there's no stray top border to fight.
const TAB_CONFIG = {
  discover:   { label: 'Discover', renderIcon: (color, focused) => <Ionicons name="sparkles" size={20} color={color} /> },
  'liked-me': { label: 'Likes',    renderIcon: (color, focused) => <LikeIcon size={18} color={color} /> },
  matches:    { label: 'Matches',  renderIcon: (color, focused) => <Ionicons name={focused ? 'chatbubbles' : 'chatbubbles-outline'} size={20} color={color} /> },
  profile:    { label: 'Profile',  renderIcon: (color, focused) => <Ionicons name={focused ? 'person-circle' : 'person-circle-outline'} size={22} color={color} /> },
}

function TabButton({ focused, label, renderIcon, onPress }) {
  const color = focused ? ACTIVE_COLOR : INACTIVE_COLOR
  const scale = useRef(new Animated.Value(1)).current

  useEffect(() => {
    if (!focused) return
    Animated.sequence([
      Animated.spring(scale, { toValue: 1.18, speed: 30, bounciness: 10, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1,    speed: 20, bounciness: 8,  useNativeDriver: true }),
    ]).start()
  }, [focused])

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={bar.btn}>
      <Animated.View style={{ transform: [{ scale }] }}>
        {renderIcon(color, focused)}
      </Animated.View>
      <Text numberOfLines={1} style={[bar.btnLabel, { color, fontWeight: focused ? '700' : '500' }]}>
        {label}
      </Text>
    </TouchableOpacity>
  )
}

// Fully custom tab bar — sized to hug its content (icons + labels) rather
// than stretching edge to edge, so it reads as a compact floating pill
// instead of a full-width bar with lots of dead space between tabs.
function CustomTabBar({ state, emitter, navigateToTab }) {
  const insets = useSafeAreaInsets()
  return (
    <View pointerEvents="box-none" style={[bar.floatWrap, { bottom: Math.max(insets.bottom, 14) }]}>
      <View style={bar.shadowWrap}>
        <View style={bar.pill}>
          <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={bar.tint} />
          <LinearGradient
            colors={['rgba(255,255,255,0.18)', 'rgba(255,255,255,0.02)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 0.6 }}
            style={StyleSheet.absoluteFill}
          />
          {state.routes.map((route, index) => {
            const config = TAB_CONFIG[route.name]
            if (!config) return null
            const focused = state.index === index
            return (
              <TabButton
                key={route.key}
                focused={focused}
                label={config.label}
                renderIcon={config.renderIcon}
                onPress={() => {
                  const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true })
                  if (!focused && !event.defaultPrevented) navigateToTab(route.key)
                }}
              />
            )
          })}
        </View>
      </View>
    </View>
  )
}

const bar = StyleSheet.create({
  floatWrap:  { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  shadowWrap: { borderRadius: BAR_RADIUS, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 10 },
  pill:       { flexDirection: 'row', alignItems: 'center', borderRadius: BAR_RADIUS, overflow: 'hidden', paddingHorizontal: 8, paddingVertical: 7, gap: 6 },
  tint:       { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(13,27,42,0.3)' },
  btn:        { alignItems: 'center', justifyContent: 'center', gap: 2, paddingHorizontal: 16, paddingVertical: 2 },
  btnLabel:   { fontSize: 10 },
})

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={props => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="discover" options={{ title: 'Discover' }} />
      <Tabs.Screen name="liked-me" options={{ title: 'Likes' }} />
      <Tabs.Screen name="matches" options={{ title: 'Matches' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  )
}
