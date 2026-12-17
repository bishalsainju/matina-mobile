import { Tabs } from 'expo-router'
import { View, Text, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { BlurView } from 'expo-blur'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { F } from '../../src/fonts'

// Custom tab button — renders the soft pink rounded-pill highlight behind the
// active icon+label. React Navigation's tabBarStyle/tabBarItemStyle can't express
// a per-item conditional background, so we take over tabBarButton entirely.
function PillTabButton({ children, onPress, accessibilityState }) {
  const focused = accessibilityState?.selected
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 4 }}>
      <View
        onTouchEnd={onPress}
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          gap: 3,
          paddingVertical: 7,
          paddingHorizontal: 14,
          borderRadius: 16,
          backgroundColor: focused ? 'rgba(255,77,109,0.18)' : 'transparent',
          minWidth: 64,
        }}
      >
        {children}
      </View>
    </View>
  )
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets()

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#FF7A9E',
        tabBarInactiveTintColor: 'rgba(255,255,255,0.5)',
        tabBarButton: (props) => <PillTabButton {...props} />,
        tabBarBackground: () => (
          <BlurView intensity={50} tint="dark" style={StyleSheet.absoluteFill}>
            <View style={{ flex: 1, backgroundColor: 'rgba(13,27,42,0.55)' }} />
          </BlurView>
        ),
        tabBarStyle: {
          backgroundColor: 'transparent',
          borderTopColor: 'rgba(255,255,255,0.1)',
          borderTopWidth: 1,
          height: 54 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 10),
          paddingTop: 4,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', fontFamily: F.semibold },
      }}
    >
      <Tabs.Screen
        name="discover"
        options={{
          title: 'Discover',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'sparkles' : 'sparkles-outline'} size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="liked-me"
        options={{
          title: 'Likes',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'heart-circle' : 'heart-circle-outline'} size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="matches"
        options={{
          title: 'Matches',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'chatbubbles' : 'chatbubbles-outline'} size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'person-circle' : 'person-circle-outline'} size={26} color={color} />
          ),
        }}
      />
    </Tabs>
  )
}
