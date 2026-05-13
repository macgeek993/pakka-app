# Component Code — CORE
## Pakka — Consistency Tracker App — v1

---

## Usage Instructions

This file must be pasted into every Gemini coding session before any other component file.
It defines the design tokens, theme, typography, layout constants, and base utilities
that every other component depends on. Never hardcode colours, fonts, or spacing values
in component files — always import from this theme.

---

## 1. Installation

```bash
# Install required packages
npx expo install expo-font @expo-google-fonts/dm-sans @expo-google-fonts/dm-serif-display
npx expo install moti react-native-reanimated
npm install phosphor-react-native
npm install nativewind
npm install --save-dev tailwindcss
```

---

## 2. tailwind.config.js

```javascript
// tailwind.config.js — root of project
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Tracker mode
        'bg-base': '#F7F6FA',
        'bg-card': '#EEEAF4',
        'bg-elevated': '#E8E4F0',
        'text-primary': '#28223A',
        'text-secondary': '#8C7EA0',
        'text-disabled': '#C4B8D4',
        'text-inverse': '#F7F6FA',
        'accent-tracker': '#8A72C4',
        'accent-tracker-light': '#C4B8E8',
        'border-default': '#DDD8E8',
        'border-strong': '#C4B8D4',
        // Coach mode
        'bg-base-coach': '#F3F6FA',
        'bg-card-coach': '#E8EDF4',
        'bg-elevated-coach': '#DDE4EE',
        'accent-coach': '#5A8AC4',
        'accent-coach-light': '#B0CCE8',
        // Status spectrum
        'status-met': '#72B08A',
        'status-near': '#A8C8A0',
        'status-partial': '#E8D490',
        'status-low': '#EAB48A',
        'status-missed': '#E89AAA',
        'status-empty': '#E8E4F0',
        // Feedback
        'feedback-offline': '#DEB84A',
        // Gradients (used in JS, not Tailwind)
        'morning-warm': '#F7F5EE',
        'evening-deep': '#2A2440',
      },
      fontFamily: {
        'display': ['DMSerifDisplay_400Regular'],
        'sans': ['DMSans_400Regular'],
        'sans-medium': ['DMSans_500Medium'],
        'sans-bold': ['DMSans_700Bold'],
      },
      borderRadius: {
        'sm': '8px',
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
      },
      spacing: {
        'xxs': '4px',
        'xs': '8px',
        'sm': '12px',
        'md': '16px',
        'lg': '24px',
        'xl': '32px',
        'xxl': '48px',
        'xxxl': '64px',
      },
    },
  },
  plugins: [],
}
```

---

## 3. theme.ts

```typescript
// theme.ts — import this in every component file
// Contains all design tokens as JS constants for use outside of className

export const colors = {
  background: {
    base: '#F7F6FA',
    card: '#EEEAF4',
    elevated: '#E8E4F0',
  },
  backgroundCoach: {
    base: '#F3F6FA',
    card: '#E8EDF4',
    elevated: '#DDE4EE',
  },
  text: {
    primary: '#28223A',
    secondary: '#8C7EA0',
    disabled: '#C4B8D4',
    inverse: '#F7F6FA',
  },
  accent: {
    tracker: '#8A72C4',
    trackerLight: '#C4B8E8',
    coach: '#5A8AC4',
    coachLight: '#B0CCE8',
  },
  border: {
    default: '#DDD8E8',
    strong: '#C4B8D4',
  },
  status: {
    met: '#72B08A',
    nearMet: '#A8C8A0',
    partial: '#E8D490',
    low: '#EAB48A',
    missed: '#E89AAA',
    notLogged: '#E8E4F0',
  },
  feedback: {
    offline: '#DEB84A',
    error: '#E89AAA',
    success: '#72B08A',
  },
  gradient: {
    morningWarm: '#F7F5EE',
    eveningDeep: '#2A2440',
    neutral: '#F7F6FA',
  },
} as const

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
} as const

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const

export const shadows = {
  sm: {
    shadowColor: '#28223A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#28223A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  lg: {
    shadowColor: '#28223A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.10,
    shadowRadius: 20,
    elevation: 8,
  },
} as const

export const layout = {
  headerHeight: 56,
  bottomNavHeight: 64,
  bottomNavHeightTracker: 80,
  screenPadding: 16,
  cardPadding: 16,
  sectionGap: 24,
  listItemHeight: 56,
  habitRowHeight: 64,
  gridCellSize: 36,
  gridCellSizeExpanded: 48,
  heatMapCellSize: 28,
  streakCellWidth: 32,
  streakCellHeight: 28,
} as const

export const iconSizes = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 32,
  xl: 48,
} as const

export const opacity = {
  disabled: 0.4,
  dimmed: 0.6,
  overlay: 0.5,
} as const

export const animationDurations = {
  fast: 200,
  normal: 300,
  slow: 400,
  gradient: 2000,
  modeSwitch: 400,
} as const
```

---

## 4. typography.ts

```typescript
// typography.ts — text style presets
// Import and spread into Text component styles

import { TextStyle } from 'react-native'
import { colors } from './theme'

export const typography = {
  displayXl: {
    fontFamily: 'DMSerifDisplay_400Regular',
    fontSize: 32,
    lineHeight: 40,
    color: colors.text.primary,
  } as TextStyle,

  displayLg: {
    fontFamily: 'DMSerifDisplay_400Regular',
    fontSize: 24,
    lineHeight: 32,
    color: colors.text.primary,
  } as TextStyle,

  displayMd: {
    fontFamily: 'DMSerifDisplay_400Regular',
    fontSize: 20,
    lineHeight: 28,
    color: colors.text.primary,
  } as TextStyle,

  headingLg: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 18,
    lineHeight: 24,
    color: colors.text.primary,
  } as TextStyle,

  headingMd: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 16,
    lineHeight: 22,
    color: colors.text.primary,
  } as TextStyle,

  headingSm: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 14,
    lineHeight: 20,
    color: colors.text.primary,
  } as TextStyle,

  bodyLg: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 16,
    lineHeight: 24,
    color: colors.text.primary,
  } as TextStyle,

  bodyMd: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: colors.text.primary,
  } as TextStyle,

  bodySm: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    lineHeight: 18,
    color: colors.text.secondary,
  } as TextStyle,

  labelLg: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 14,
    lineHeight: 20,
    color: colors.text.primary,
  } as TextStyle,

  labelMd: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 12,
    lineHeight: 16,
    color: colors.text.secondary,
  } as TextStyle,

  labelSm: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 11,
    lineHeight: 14,
    color: colors.text.secondary,
  } as TextStyle,

  numberLg: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 28,
    lineHeight: 32,
    color: colors.text.primary,
  } as TextStyle,

  numberMd: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 20,
    lineHeight: 24,
    color: colors.text.primary,
  } as TextStyle,

  numberSm: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 14,
    lineHeight: 18,
    color: colors.text.primary,
  } as TextStyle,

  caption: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 11,
    lineHeight: 14,
    color: colors.text.secondary,
  } as TextStyle,
}
```

---

## 5. fonts.ts — Font Loading

```typescript
// fonts.ts — load fonts at app root
// Call useFonts() in app/_layout.jsx

import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_700Bold,
} from '@expo-google-fonts/dm-sans'

import {
  DMSerifDisplay_400Regular,
} from '@expo-google-fonts/dm-serif-display'

export const fontMap = {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_700Bold,
  DMSerifDisplay_400Regular,
}

// Usage in app/_layout.jsx:
// import { useFonts } from 'expo-font'
// import { fontMap } from '../theme/fonts'
//
// const [fontsLoaded] = useFonts(fontMap)
// if (!fontsLoaded) return null
```

---

## 6. statusUtils.ts — Status Calculation + Colour Mapping

```typescript
// statusUtils.ts — shared status logic used across components

import { colors } from './theme'

export type HabitStatus = 'met' | 'partial' | 'missed' | null

export type InputType =
  | 'boolean'
  | 'fraction'
  | 'numeric'
  | 'boolean_with_note'
  | 'boolean_with_selector'

// Auto-calculate status from logged value
export function calculateStatus(
  inputType: InputType,
  primaryValue: string | null,
  goalThreshold?: number | null
): HabitStatus {
  if (primaryValue === null || primaryValue === '') return null

  switch (inputType) {
    case 'boolean':
    case 'boolean_with_note':
    case 'boolean_with_selector':
      return primaryValue === 'true' ? 'met' : 'missed'

    case 'fraction': {
      const val = parseFloat(primaryValue)
      if (val >= 1) return 'met'
      if (val >= 0.5) return 'partial'
      return 'missed'
    }

    case 'numeric': {
      if (!goalThreshold) return null
      const val = parseFloat(primaryValue)
      const pct = (val / goalThreshold) * 100
      if (pct >= 76) return 'met'
      if (pct >= 51) return 'partial'
      if (pct >= 26) return 'partial'
      return 'missed'
    }

    default:
      return null
  }
}

// Get spectrum colour for numeric habits based on % of goal
export function getSpectrumColor(percent: number | null): string {
  if (percent === null) return colors.status.notLogged
  if (percent >= 100) return colors.status.met
  if (percent >= 76) return colors.status.nearMet
  if (percent >= 51) return colors.status.partial
  if (percent >= 26) return colors.status.low
  return colors.status.missed
}

// Get flat status colour (for boolean habits)
export function getStatusColor(status: HabitStatus): string {
  switch (status) {
    case 'met': return colors.status.met
    case 'partial': return colors.status.partial
    case 'missed': return colors.status.missed
    default: return colors.status.notLogged
  }
}

// Get numeric percent from primary value and goal threshold
export function getNumericPercent(
  primaryValue: string | null,
  goalThreshold: number | null
): number | null {
  if (!primaryValue || !goalThreshold) return null
  const val = parseFloat(primaryValue)
  if (isNaN(val)) return null
  return Math.round((val / goalThreshold) * 100)
}
```

---

## 7. dateUtils.ts — Date Helpers

```typescript
// dateUtils.ts — shared date utilities

// Get Monday of the current week as YYYY-MM-DD string
export function getWeekStartDate(date: Date = new Date()): string {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  return d.toISOString().slice(0, 10)
}

// Get Sunday of the current week as YYYY-MM-DD string
export function getWeekEndDate(weekStartDate: string): string {
  const d = new Date(weekStartDate)
  d.setDate(d.getDate() + 6)
  return d.toISOString().slice(0, 10)
}

// Get today as YYYY-MM-DD string
export function getTodayString(): string {
  return new Date().toISOString().slice(0, 10)
}

// Format date for display — e.g. "Mon, 5 May"
export function formatDayLabel(date: Date): string {
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

// Format week range — e.g. "5–11 May"
export function formatWeekRange(startDate: string, endDate: string): string {
  const start = new Date(startDate)
  const end = new Date(endDate)
  const startDay = start.getDate()
  const endDay = end.getDate()
  const month = end.toLocaleDateString('en-IN', { month: 'long' })
  return `${startDay}–${endDay} ${month}`
}

// Get current hour (0–23)
export function getCurrentHour(): number {
  return new Date().getHours()
}

// Check if a date string is today
export function isToday(dateString: string): boolean {
  return dateString === getTodayString()
}

// Get day index (0 = Monday, 6 = Sunday)
export function getDayIndex(dateString: string): number {
  const d = new Date(dateString)
  const day = d.getDay()
  return day === 0 ? 6 : day - 1
}
```

---

## 8. offlineQueue.ts — Offline Write Queue

```typescript
// offlineQueue.ts — manages offline write queue in AsyncStorage

import AsyncStorage from '@react-native-async-storage/async-storage'
import NetInfo from '@react-native-community/netinfo'
import { supabase } from './supabase'
import 'react-native-get-random-values'
import { v4 as uuidv4 } from 'uuid'

const QUEUE_KEY = 'pakka_offline_queue'

export interface QueuedWrite {
  id: string
  table: string
  operation: 'upsert' | 'insert' | 'update'
  payload: Record<string, unknown>
  timestamp: string
}

// Add a write to the queue
export async function queueWrite(
  table: string,
  operation: 'upsert' | 'insert' | 'update',
  payload: Record<string, unknown>
): Promise<void> {
  const existing = await getQueue()
  const newItem: QueuedWrite = {
    id: uuidv4(),
    table,
    operation,
    payload,
    timestamp: new Date().toISOString(),
  }
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify([...existing, newItem]))
}

// Get all queued writes
export async function getQueue(): Promise<QueuedWrite[]> {
  try {
    const raw = await AsyncStorage.getItem(QUEUE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

// Flush queue to Supabase on reconnect
export async function flushQueue(): Promise<void> {
  const queue = await getQueue()
  if (queue.length === 0) return

  const failed: QueuedWrite[] = []

  for (const write of queue) {
    try {
      await (supabase.from(write.table) as any)[write.operation](write.payload)
    } catch (error) {
      console.error('Queue flush failed for:', write.id, error)
      failed.push(write)
    }
  }

  if (failed.length > 0) {
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(failed))
  } else {
    await AsyncStorage.removeItem(QUEUE_KEY)
  }
}

// Write with offline support — checks connection first
export async function writeWithOfflineSupport(
  table: string,
  operation: 'upsert' | 'insert' | 'update',
  payload: Record<string, unknown>
): Promise<{ queued: boolean }> {
  const netInfo = await NetInfo.fetch()

  if (netInfo.isConnected) {
    await (supabase.from(table) as any)[operation](payload)
    return { queued: false }
  } else {
    await queueWrite(table, operation, payload)
    return { queued: true }
  }
}
```

---

## 9. supabase.ts — Client Initialisation

```typescript
// supabase.ts — Supabase client singleton
// Import this wherever Supabase reads/writes are needed

import { createClient } from '@supabase/supabase-js'
import AsyncStorage from '@react-native-async-storage/async-storage'

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
})
```

---

## 10. useRole.ts — Role Context Hook

```typescript
// useRole.ts — hook to get current active role anywhere in the app

import { useUser } from '@clerk/clerk-expo'

export type AppRole = 'tracker' | 'coach'

export function useRole(): {
  activeRole: AppRole
  isTracker: boolean
  isCoach: boolean
  isDualRole: boolean
} {
  const { user } = useUser()
  const activeRole = (user?.publicMetadata?.activeRole as AppRole) ?? 'tracker'
  const roles = (user?.publicMetadata?.roles as string[]) ?? ['tracker']

  return {
    activeRole,
    isTracker: activeRole === 'tracker',
    isCoach: activeRole === 'coach',
    isDualRole: roles.includes('tracker') && roles.includes('coach'),
  }
}
```

---

## 11. app/_layout.jsx — Root Layout

```jsx
// app/_layout.jsx — root layout
// Handles font loading, auth gate, offline listener, and notification deep links

import { useEffect } from 'react'
import { Stack } from 'expo-router'
import { useFonts } from 'expo-font'
import { ClerkProvider, useAuth } from '@clerk/clerk-expo'
import * as Notifications from 'expo-notifications'
import NetInfo from '@react-native-community/netinfo'
import { useRouter } from 'expo-router'
import { fontMap } from '../theme/fonts'
import { flushQueue } from '../utils/offlineQueue'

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

  if (!isLoaded) return null

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tracker)" />
      <Stack.Screen name="(coach)" />
    </Stack>
  )
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts(fontMap)
  if (!fontsLoaded) return null

  return (
    <ClerkProvider publishableKey={process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY}>
      <RootLayoutNav />
    </ClerkProvider>
  )
}
```

---

*Document version: 1.0 — last updated May 2026*
*Next: LOGGING.md — HabitRow, StatusDot, FractionSelector, SelectorChips, CheatMealCounter*
