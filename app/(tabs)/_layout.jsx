import { Tabs } from 'expo-router'
import { colors } from '../../src/colors'

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.fg3,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          height: 60,
          paddingBottom: 8,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="discover"  options={{ title: 'Discover', tabBarIcon: ({ color }) => <TabIcon emoji="🔥" color={color} /> }} />
      <Tabs.Screen name="liked-me" options={{ title: 'Likes',    tabBarIcon: ({ color }) => <TabIcon emoji="⭐" color={color} /> }} />
      <Tabs.Screen name="matches"  options={{ title: 'Matches',  tabBarIcon: ({ color }) => <TabIcon emoji="💕" color={color} /> }} />
      <Tabs.Screen name="profile"  options={{ title: 'Profile',  tabBarIcon: ({ color }) => <TabIcon emoji="👤" color={color} /> }} />
    </Tabs>
  )
}

function TabIcon({ emoji, color }) {
  const { Text } = require('react-native')
  return <Text style={{ fontSize: 20 }}>{emoji}</Text>
}
