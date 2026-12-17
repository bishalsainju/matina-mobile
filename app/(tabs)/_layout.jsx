import { Tabs } from 'expo-router'
import { View, Text } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import LikeIcon from '../../components/LikeIcon'
import { F } from '../../src/fonts'

const ACTIVE_COLOR   = '#FF4D6D'
const INACTIVE_COLOR = 'rgba(255,255,255,0.5)'

// Renders icon + label together behind a pill highlight when active. Built as
// the tabBarIcon (not a custom tabBarButton) because `focused` is reliably
// passed there — a custom tabBarButton's accessibilityState.selected was not
// resolving correctly in this React Navigation version, leaving every pill
// permanently blank.
function TabIcon({ focused, renderIcon, label }) {
  const color = focused ? ACTIVE_COLOR : INACTIVE_COLOR
  return (
    <View
      style={{
        minWidth: 72,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
        paddingVertical: 7,
        paddingHorizontal: 14,
        borderRadius: 18,
        backgroundColor: focused ? 'rgba(139,13,34,0.88)' : 'transparent',
      }}
    >
      {renderIcon(color)}
      <Text style={{ fontSize: 11, fontWeight: '600', fontFamily: F.semibold, color }}>{label}</Text>
    </View>
  )
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets()

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: '#0D1B2A',
          borderTopColor: 'rgba(255,255,255,0.1)',
          borderTopWidth: 1,
          height: 60 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 10),
          paddingTop: 6,
        },
        tabBarItemStyle: { paddingTop: 0 },
      }}
    >
      <Tabs.Screen
        name="discover"
        options={{
          title: 'Discover',
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} label="Discover" renderIcon={color => <Ionicons name="sparkles" size={24} color={color} />} />
          ),
        }}
      />
      <Tabs.Screen
        name="liked-me"
        options={{
          title: 'Likes',
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} label="Likes" renderIcon={color => <LikeIcon size={22} color={color} />} />
          ),
        }}
      />
      <Tabs.Screen
        name="matches"
        options={{
          title: 'Matches',
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} label="Matches" renderIcon={color => <Ionicons name={focused ? 'chatbubbles' : 'chatbubbles-outline'} size={24} color={color} />} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} label="Profile" renderIcon={color => <Ionicons name={focused ? 'person-circle' : 'person-circle-outline'} size={26} color={color} />} />
          ),
        }}
      />
    </Tabs>
  )
}
