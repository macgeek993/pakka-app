// (tracker)/_layout.tsx — Tracker tab navigation
import { Tabs } from 'expo-router'
import { Text, View } from 'react-native'
import { colors } from '../../theme/theme'

export default function TrackerLayout() {
  return (
    <Tabs 
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.background.base,
          borderTopColor: colors.border.default,
          height: 80,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: colors.accent.tracker,
        tabBarInactiveTintColor: colors.text.secondary,
        tabBarLabelStyle: {
          fontSize: 11,
          fontFamily: 'DMSans_500Medium',
        },
      }}
    >
      <Tabs.Screen 
        name="week" 
        options={{
          title: 'Week',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>📅</Text>,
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
        name="today" 
        options={{
          title: 'Today',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 28 }}>●</Text>,
        }}
      />
      <Tabs.Screen 
        name="chat" 
        options={{
          title: 'Chat',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>💬</Text>,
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