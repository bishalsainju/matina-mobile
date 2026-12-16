import { Tabs } from 'expo-router'
import { View, Pressable, StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { colors, CARD_GRADIENT } from '../../src/colors'
import { F } from '../../src/fonts'

function TabButton({ children, onPress, accessibilityState, style }) {
  const focused = accessibilityState?.selected
  return (
    <Pressable onPress={onPress} style={[style, tb.item]}>
      {focused && (
        <LinearGradient colors={CARD_GRADIENT} style={tb.pill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
      )}
      <View style={tb.content}>{children}</View>
    </Pressable>
  )
}

const tb = StyleSheet.create({
  item:    { alignItems: 'center', justifyContent: 'center' },
  pill:    { position: 'absolute', top: 2, bottom: 2, left: 6, right: 6, borderRadius: 16 },
  content: { alignItems: 'center', justifyContent: 'center' },
})

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.fg3,
        tabBarButton: (props) => <TabButton {...props} />,
        tabBarStyle: {
          backgroundColor: colors.bg,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 64,
          paddingBottom: 10,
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
            <Ionicons name={focused ? 'compass' : 'compass-outline'} size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="liked-me"
        options={{
          title: 'Likes',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'star' : 'star-outline'} size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="matches"
        options={{
          title: 'Matches',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'chatbubble' : 'chatbubble-outline'} size={24} color={color} />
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
