import { useEffect, useRef } from 'react'
import { Tabs, usePathname } from 'expo-router'
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { BlurView } from 'expo-blur'
import { LinearGradient } from 'expo-linear-gradient'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import LikeIcon from '../../components/LikeIcon'

const ACTIVE_COLOR   = '#FF4D6D'
const INACTIVE_COLOR = 'rgba(255,255,255,0.8)'
const BAR_RADIUS      = 28

// Custom tabBarButton — gets the full tab-column width (unlike tabBarIcon,
// which shrinks to an icon-only slot once tabBarShowLabel is false). Focus is
// read from the actual URL path via usePathname() rather than
// accessibilityState.selected, which wasn't resolving reliably here.
function TabButton({ routeName, label, renderIcon, onPress }) {
  const pathname = usePathname()
  const focused = pathname === routeName || (routeName === '/discover' && pathname === '/')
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
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 }}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        {renderIcon(color)}
      </Animated.View>
      <Text numberOfLines={1} style={{ fontSize: 10, fontWeight: focused ? '700' : '500', color }}>
        {label}
      </Text>
    </TouchableOpacity>
  )
}

// Glossy/mirror-like floating pill — BlurView for the actual blur (tint color
// itself is unreliable on this RN build, so paired with an explicit, lightly
// tinted navy overlay rather than a solid one, for a more see-through bar), a
// top-down white sheen for the "glass catching light" look, and a hairline
// top highlight for a reflective glass edge.
function TabBarBackground() {
  return (
    <View style={bar.wrap}>
      <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} />
      <View style={bar.tint} />
      <LinearGradient
        colors={['rgba(255,255,255,0.18)', 'rgba(255,255,255,0.02)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 0.6 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={bar.topHighlight} />
    </View>
  )
}

const bar = StyleSheet.create({
  wrap:         { flex: 1, borderRadius: BAR_RADIUS, overflow: 'hidden' },
  tint:         { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(13,27,42,0.3)' },
  topHighlight: { position: 'absolute', top: 0, left: 16, right: 16, height: 1, backgroundColor: 'rgba(255,255,255,0.32)' },
})

export default function TabsLayout() {
  const insets = useSafeAreaInsets()

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarBackground: () => <TabBarBackground />,
        tabBarStyle: {
          position: 'absolute',
          left: 64,
          right: 64,
          bottom: Math.max(insets.bottom, 14),
          height: 64,
          paddingTop: 8,
          paddingBottom: 6,
          borderRadius: BAR_RADIUS,
          borderTopWidth: 0,
          backgroundColor: 'transparent',
          elevation: 0,
          shadowColor: '#000',
          shadowOpacity: 0.3,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 8 },
        },
      }}
    >
      <Tabs.Screen
        name="discover"
        options={{
          title: 'Discover',
          tabBarButton: (props) => (
            <TabButton
              routeName="/discover"
              label="Discover"
              onPress={props.onPress}
              renderIcon={color => <Ionicons name="sparkles" size={23} color={color} />}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="liked-me"
        options={{
          title: 'Likes',
          tabBarButton: (props) => (
            <TabButton
              routeName="/liked-me"
              label="Likes"
              onPress={props.onPress}
              renderIcon={color => <LikeIcon size={21} color={color} />}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="matches"
        options={{
          title: 'Matches',
          tabBarButton: (props) => (
            <TabButton
              routeName="/matches"
              label="Matches"
              onPress={props.onPress}
              renderIcon={color => <Ionicons name={color === ACTIVE_COLOR ? 'chatbubbles' : 'chatbubbles-outline'} size={23} color={color} />}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarButton: (props) => (
            <TabButton
              routeName="/profile"
              label="Profile"
              onPress={props.onPress}
              renderIcon={color => <Ionicons name={color === ACTIVE_COLOR ? 'person-circle' : 'person-circle-outline'} size={25} color={color} />}
            />
          ),
        }}
      />
    </Tabs>
  )
}
