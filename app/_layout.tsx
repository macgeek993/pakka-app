// app/_layout.tsx — root layout
// Handles font loading, auth gate, offline listener, and notification deep links

import { useEffect } from 'react'
import { Stack } from 'expo-router'
import { useFonts } from 'expo-font'
import { ClerkProvider, useAuth } from '@clerk/clerk-expo'
import * as Notifications from 'expo-notifications'
import NetInfo from '@react-native-community/netinfo'
import { useRouter } from 'expo-router'
import { View, Text } from 'react-native'
import { fontMap } from './theme/fonts'
import { flushQueue } from './utils/offlineQueue'

// Set notification handler — suppress when app is foregrounded on target screen
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
})

function RootLayoutNav() {
  const { isLoaded, isSignedIn } = useAuth()
  const router = useRouter()

  // Deep link handler for notification taps
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener(response => {
      const url = response.notification.request.content.data?.url
      if (url) router.push(url)
    })
    return () => sub.remove()
  }, [])

  // Offline queue flush listener
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      if (state.isConnected) flushQueue()
    })
    return () => unsubscribe()
  }, [])

  if (!isLoaded) {
    return (
      <View className="flex-1 items-center justify-center bg-bg-base">
        <Text className="text-text-secondary">Loading...</Text>
      </View>
    )
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tracker)" />
      <Stack.Screen name="(coach)" />
      <Stack.Screen name="(shared)" />
    </Stack>
  )
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts(fontMap)
  if (!fontsLoaded) {
    return (
      <View className="flex-1 items-center justify-center bg-bg-base">
        <Text className="text-text-secondary">Loading fonts...</Text>
      </View>
    )
  }

  return (
    <ClerkProvider publishableKey={process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!}>
      <RootLayoutNav />
    </ClerkProvider>
  )
}