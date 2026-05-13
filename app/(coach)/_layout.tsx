// (coach)/_layout.tsx — Coach tab navigation
import { Tabs } from 'expo-router'
import { Text, View } from 'react-native'
import { colors } from '../../theme/theme'

export default function CoachLayout() {
  return (
    <Tabs 
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.backgroundCoach.base,
          borderTopColor: colors.border.default,
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: colors.accent.coach,
        tabBarInactiveTintColor: colors.text.secondary,
        tabBarLabelStyle: {
          fontSize: 11,
          fontFamily: 'DMSans_500Medium',
        },
      }}
    >
      <Tabs.Screen 
        name="chat" 
        options={{
          title: 'Chat',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>💬</Text>,
        }}
      />
      <Tabs.Screen 
        name="reviews" 
        options={{
          title: 'Reviews',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>📝</Text>,
        }}
      />
      <Tabs.Screen 
        name="insights" 
        options={{
          title: 'Insights',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>📊</Text>,
        }}
      />
      <Tabs.Screen 
        name="settings" 
        options={{
          href: '../../(shared)/settings',
          title: '☰',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>☰</Text>,
        }}
      />
    </Tabs>
  )
}