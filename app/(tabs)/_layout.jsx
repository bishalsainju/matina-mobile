import { Tabs, usePathname } from 'expo-router'
import { View, Text, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import LikeIcon from '../../components/LikeIcon'
import { F } from '../../src/fonts'

const ACTIVE_COLOR   = '#FF4D6D'
const INACTIVE_COLOR = 'rgba(255,255,255,0.5)'

// Custom tabBarButton — gets the full tab-column width (unlike tabBarIcon,
// which shrinks to an icon-only slot once tabBarShowLabel is false). Focus is
// read from the actual URL path via usePathname() rather than
// accessibilityState.selected, which wasn't resolving reliably here.
function TabButton({ routeName, label, renderIcon, onPress }) {
  const pathname = usePathname()
  const focused = pathname === routeName || (routeName === '/discover' && pathname === '/')
  const color = focused ? ACTIVE_COLOR : INACTIVE_COLOR

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 4 }}
    >
      <View
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          gap: 3,
          paddingVertical: 7,
          paddingHorizontal: 10,
          borderRadius: 18,
          backgroundColor: focused ? 'rgba(139,13,34,0.88)' : 'transparent',
        }}
      >
        {renderIcon(color)}
        <Text numberOfLines={1} style={{ fontSize: 10, fontWeight: '600', fontFamily: F.semibold, color }}>{label}</Text>
      </View>
    </TouchableOpacity>
  )
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets()

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#0D1B2A',
          borderTopColor: 'rgba(255,255,255,0.1)',
          borderTopWidth: 1,
          height: 60 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 10),
          paddingTop: 6,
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
              renderIcon={color => <Ionicons name="sparkles" size={24} color={color} />}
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
              renderIcon={color => <LikeIcon size={22} color={color} />}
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
              renderIcon={color => <Ionicons name={color === ACTIVE_COLOR ? 'chatbubbles' : 'chatbubbles-outline'} size={24} color={color} />}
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
              renderIcon={color => <Ionicons name={color === ACTIVE_COLOR ? 'person-circle' : 'person-circle-outline'} size={26} color={color} />}
            />
          ),
        }}
      />
    </Tabs>
  )
}
