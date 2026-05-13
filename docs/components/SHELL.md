# Component Code — SHELL
## Pakka — Consistency Tracker App — v1

---

## Usage Instructions

Paste CORE.md into your Gemini session first, then this file.
This file covers all structural shell components — navigation, overlays, and system indicators.

Components in this file:
- BottomNavBar
- SideMenu
- RoleToggle
- CardPopup
- OfflineIndicator

---

## 1. OfflineIndicator

```tsx
// components/OfflineIndicator.tsx

import React from 'react'
import { View } from 'react-native'
import { MotiView } from 'moti'
import { colors } from '../theme/theme'

interface OfflineIndicatorProps {
  isOffline: boolean
  isSyncing?: boolean
}

export function OfflineIndicator({ isOffline, isSyncing = false }: OfflineIndicatorProps) {
  if (!isOffline) return null

  return (
    <MotiView
      from={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ type: 'timing', duration: 300 }}
    >
      <MotiView
        animate={
          isSyncing
            ? { scale: [1, 1.3, 1], opacity: [1, 0.5, 1] }
            : { scale: 1, opacity: 1 }
        }
        transition={
          isSyncing
            ? { type: 'timing', duration: 800, loop: true }
            : { type: 'timing', duration: 200 }
        }
        style={{
          width: 8,
          height: 8,
          borderRadius: 4,
          backgroundColor: colors.feedback.offline,
        }}
      />
    </MotiView>
  )
}
```

---

## 2. CardPopup

```tsx
// components/CardPopup.tsx

import React from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  Pressable,
  ScrollView,
  Dimensions,
} from 'react-native'
import { MotiView } from 'moti'
import { X } from 'phosphor-react-native'
import { colors, radius, shadows, spacing, iconSizes } from '../theme/theme'
import { typography } from '../theme/typography'

const SCREEN_HEIGHT = Dimensions.get('window').height

interface CardPopupProps {
  isVisible: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  snapPoint?: 'half' | 'full'
}

export function CardPopup({
  isVisible,
  onClose,
  title,
  children,
  snapPoint = 'half',
}: CardPopupProps) {
  const maxHeight = snapPoint === 'full'
    ? SCREEN_HEIGHT * 0.9
    : SCREEN_HEIGHT * 0.5

  return (
    <>
      {/* Backdrop */}
      {isVisible && (
        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: isVisible ? 0.5 : 0 }}
          transition={{ type: 'timing', duration: 200 }}
          style={{
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: colors.text.primary,
            zIndex: 10,
          }}
        >
          <Pressable style={{ flex: 1 }} onPress={onClose} />
        </MotiView>
      )}

      {/* Card */}
      <MotiView
        animate={{
          translateY: isVisible ? 0 : SCREEN_HEIGHT,
        }}
        transition={{ type: 'spring', damping: 20 }}
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          maxHeight,
          backgroundColor: colors.background.base,
          borderTopLeftRadius: radius.xl,
          borderTopRightRadius: radius.xl,
          zIndex: 20,
          ...shadows.lg,
        }}
      >
        {/* Handle bar */}
        <View className="items-center pt-3 pb-1">
          <View
            style={{
              width: 36,
              height: 4,
              borderRadius: 2,
              backgroundColor: colors.border.strong,
            }}
          />
        </View>

        {/* Header */}
        <View
          className="flex-row items-center justify-between"
          style={{ paddingHorizontal: spacing.md, paddingVertical: spacing.sm }}
        >
          <Text style={typography.headingMd}>{title}</Text>
          <TouchableOpacity onPress={onClose} activeOpacity={0.7}>
            <X
              size={iconSizes.sm}
              color={colors.text.secondary}
              weight="regular"
            />
          </TouchableOpacity>
        </View>

        {/* Content */}
        <ScrollView
          style={{ paddingHorizontal: spacing.md }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: spacing.xl }}
        >
          {children}
        </ScrollView>
      </MotiView>
    </>
  )
}
```

---

## 3. RoleToggle

```tsx
// components/RoleToggle.tsx

import React from 'react'
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native'
import { MotiView } from 'moti'
import { ArrowsClockwise } from 'phosphor-react-native'
import { colors, radius, spacing, iconSizes } from '../theme/theme'
import { typography } from '../theme/typography'

interface RoleToggleProps {
  activeRole: 'tracker' | 'coach'
  onSwitch: () => void
  isLoading?: boolean
}

export function RoleToggle({ activeRole, onSwitch, isLoading = false }: RoleToggleProps) {
  const isTracker = activeRole === 'tracker'
  const label = isTracker ? 'Switch to Coach' : 'Switch to Tracker'
  const accentColor = isTracker ? colors.accent.tracker : colors.accent.coach

  return (
    <TouchableOpacity
      onPress={onSwitch}
      disabled={isLoading}
      activeOpacity={0.7}
    >
      <MotiView
        animate={{ borderColor: accentColor }}
        transition={{ type: 'timing', duration: 400 }}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: accentColor,
          backgroundColor: colors.background.elevated,
        }}
      >
        <View>
          <Text style={[typography.labelSm, { color: colors.text.secondary }]}>
            Current mode
          </Text>
          <Text
            style={[
              typography.headingSm,
              { color: accentColor, textTransform: 'capitalize' },
            ]}
          >
            {activeRole}
          </Text>
        </View>

        {isLoading ? (
          <ActivityIndicator size="small" color={accentColor} />
        ) : (
          <View className="flex-row items-center gap-xs">
            <Text style={[typography.labelMd, { color: accentColor }]}>
              {label}
            </Text>
            <ArrowsClockwise
              size={iconSizes.xs}
              color={accentColor}
              weight="regular"
            />
          </View>
        )}
      </MotiView>
    </TouchableOpacity>
  )
}
```

---

## 4. SideMenu

```tsx
// components/SideMenu.tsx

import React from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  Pressable,
  ScrollView,
  Dimensions,
} from 'react-native'
import { MotiView } from 'moti'
import {
  User,
  Gear,
  ChatCircle,
  Question,
  Star,
  Info,
  X,
} from 'phosphor-react-native'
import { RoleToggle } from './RoleToggle'
import { colors, radius, spacing, shadows, iconSizes } from '../theme/theme'
import { typography } from '../theme/typography'

const SCREEN_WIDTH = Dimensions.get('window').width
const MENU_WIDTH = SCREEN_WIDTH * 0.8

interface MenuUser {
  displayName: string
  email: string
  roles: string[]
  activeRole: 'tracker' | 'coach'
}

interface SideMenuProps {
  isVisible: boolean
  onClose: () => void
  user: MenuUser
  onNavigate: (destination: string) => void
  onRoleSwitch: () => void
  appVersion: string
  isRoleSwitching?: boolean
}

interface MenuItem {
  icon: React.ReactNode
  label: string
  destination: string
}

export function SideMenu({
  isVisible,
  onClose,
  user,
  onNavigate,
  onRoleSwitch,
  appVersion,
  isRoleSwitching = false,
}: SideMenuProps) {
  const accentColor =
    user.activeRole === 'tracker' ? colors.accent.tracker : colors.accent.coach

  const menuItems: MenuItem[] = [
    {
      icon: <User size={iconSizes.sm} color={colors.text.secondary} weight="regular" />,
      label: 'Profile',
      destination: 'profile',
    },
    {
      icon: <Gear size={iconSizes.sm} color={colors.text.secondary} weight="regular" />,
      label: 'Settings',
      destination: 'settings',
    },
    {
      icon: <ChatCircle size={iconSizes.sm} color={colors.text.secondary} weight="regular" />,
      label: 'Request a Feature',
      destination: 'feature-request',
    },
    {
      icon: <Question size={iconSizes.sm} color={colors.text.secondary} weight="regular" />,
      label: 'Help',
      destination: 'help',
    },
    {
      icon: <Star size={iconSizes.sm} color={colors.text.secondary} weight="regular" />,
      label: 'Rate Pakka',
      destination: 'rate',
    },
  ]

  // Initials avatar
  const initials = user.displayName
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <>
      {/* Backdrop */}
      {isVisible && (
        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          exit={{ opacity: 0 }}
          transition={{ type: 'timing', duration: 280 }}
          style={{
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: colors.text.primary,
            zIndex: 10,
          }}
        >
          <Pressable style={{ flex: 1 }} onPress={onClose} />
        </MotiView>
      )}

      {/* Menu panel */}
      <MotiView
        animate={{ translateX: isVisible ? 0 : MENU_WIDTH }}
        transition={{ type: 'spring', damping: 24 }}
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          width: MENU_WIDTH,
          backgroundColor:
            user.activeRole === 'tracker'
              ? colors.background.card
              : colors.backgroundCoach.card,
          zIndex: 20,
          ...shadows.lg,
        }}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: spacing.xxxl }}
        >
          {/* Close button */}
          <TouchableOpacity
            onPress={onClose}
            style={{
              alignSelf: 'flex-end',
              padding: spacing.md,
              marginTop: spacing.xl,
            }}
          >
            <X size={iconSizes.sm} color={colors.text.secondary} weight="regular" />
          </TouchableOpacity>

          {/* User info */}
          <View
            style={{
              paddingHorizontal: spacing.md,
              paddingBottom: spacing.lg,
              borderBottomWidth: 0.5,
              borderBottomColor: colors.border.default,
            }}
          >
            {/* Avatar */}
            <View
              style={{
                width: 52,
                height: 52,
                borderRadius: 26,
                backgroundColor: accentColor,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: spacing.sm,
              }}
            >
              <Text
                style={[
                  typography.headingMd,
                  { color: colors.text.inverse },
                ]}
              >
                {initials}
              </Text>
            </View>
            <Text style={typography.headingSm}>{user.displayName}</Text>
            <Text style={[typography.caption, { marginTop: 2 }]}>{user.email}</Text>
          </View>

          {/* Role toggle — only if dual role */}
          {user.roles.includes('tracker') && user.roles.includes('coach') && (
            <View
              style={{
                paddingHorizontal: spacing.md,
                paddingVertical: spacing.md,
                borderBottomWidth: 0.5,
                borderBottomColor: colors.border.default,
              }}
            >
              <RoleToggle
                activeRole={user.activeRole}
                onSwitch={onRoleSwitch}
                isLoading={isRoleSwitching}
              />
            </View>
          )}

          {/* Menu items */}
          <View style={{ paddingTop: spacing.sm }}>
            {menuItems.map(item => (
              <TouchableOpacity
                key={item.destination}
                onPress={() => {
                  onNavigate(item.destination)
                  onClose()
                }}
                activeOpacity={0.7}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: spacing.sm,
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.sm + 4,
                }}
              >
                {item.icon}
                <Text style={typography.bodyMd}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Footer */}
          <View
            style={{
              paddingHorizontal: spacing.md,
              paddingTop: spacing.lg,
              borderTopWidth: 0.5,
              borderTopColor: colors.border.default,
              marginTop: spacing.lg,
            }}
          >
            <View className="flex-row items-center gap-xs">
              <Info
                size={iconSizes.xs}
                color={colors.text.disabled}
                weight="regular"
              />
              <Text style={[typography.caption, { color: colors.text.disabled }]}>
                Pakka v{appVersion}
              </Text>
            </View>
            <Text
              style={[
                typography.caption,
                { color: colors.text.disabled, marginTop: spacing.xs },
              ]}
            >
              Made with care 🤍
            </Text>
          </View>
        </ScrollView>
      </MotiView>
    </>
  )
}
```

---

## 5. BottomNavBar

```tsx
// components/BottomNavBar.tsx
// Two variants — tracker (5-part with centre Today button) and coach (4-part flat)

import React from 'react'
import { View, Text, TouchableOpacity } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  CalendarBlank,
  ChartBar,
  House,
  ChatCircle,
  List,
  ClipboardText,
} from 'phosphor-react-native'
import { colors, layout, shadows, iconSizes } from '../theme/theme'
import { typography } from '../theme/typography'

interface BottomNavBarProps {
  variant: 'tracker' | 'coach'
  activeTab: string
  onTabPress: (tab: string) => void
  chatUnreadCount?: number
  reviewsPendingCount?: number
}

interface TabItem {
  key: string
  label: string
  Icon: any
}

const TRACKER_TABS: TabItem[] = [
  { key: 'week', label: 'Week', Icon: CalendarBlank },
  { key: 'insights', label: 'Insights', Icon: ChartBar },
  { key: 'chat', label: 'Chat', Icon: ChatCircle },
  { key: 'menu', label: 'Menu', Icon: List },
]

const COACH_TABS: TabItem[] = [
  { key: 'chat', label: 'Chat', Icon: ChatCircle },
  { key: 'reviews', label: 'Reviews', Icon: ClipboardText },
  { key: 'insights', label: 'Insights', Icon: ChartBar },
  { key: 'menu', label: 'Menu', Icon: List },
]

export function BottomNavBar({
  variant,
  activeTab,
  onTabPress,
  chatUnreadCount = 0,
  reviewsPendingCount = 0,
}: BottomNavBarProps) {
  const insets = useSafeAreaInsets()
  const isTracker = variant === 'tracker'
  const accentColor = isTracker ? colors.accent.tracker : colors.accent.coach
  const tabs = isTracker ? TRACKER_TABS : COACH_TABS

  function getBadgeCount(tabKey: string): number {
    if (tabKey === 'chat') return chatUnreadCount
    if (tabKey === 'reviews') return reviewsPendingCount
    return 0
  }

  return (
    <View
      style={[
        {
          backgroundColor: isTracker
            ? colors.background.base
            : colors.backgroundCoach.base,
          paddingBottom: insets.bottom,
          borderTopWidth: 0.5,
          borderTopColor: colors.border.default,
        },
        shadows.sm,
      ]}
    >
      <View
        style={{
          flexDirection: 'row',
          height: isTracker ? layout.bottomNavHeightTracker : layout.bottomNavHeight,
          alignItems: 'center',
        }}
      >
        {isTracker ? (
          // TRACKER — 5-part with centre Today button
          <>
            {/* Left two tabs */}
            {TRACKER_TABS.slice(0, 2).map(tab => (
              <NavTab
                key={tab.key}
                tab={tab}
                isActive={activeTab === tab.key}
                accentColor={accentColor}
                badgeCount={getBadgeCount(tab.key)}
                onPress={() => onTabPress(tab.key)}
              />
            ))}

            {/* Centre Today button */}
            <View style={{ flex: 1, alignItems: 'center' }}>
              <TouchableOpacity
                onPress={() => onTabPress('today')}
                activeOpacity={0.8}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  backgroundColor:
                    activeTab === 'today' ? accentColor : colors.background.elevated,
                  alignItems: 'center',
                  justifyContent: 'center',
                  ...shadows.md,
                  borderWidth: activeTab === 'today' ? 0 : 1.5,
                  borderColor: accentColor,
                }}
              >
                <House
                  size={iconSizes.md}
                  color={activeTab === 'today' ? colors.text.inverse : accentColor}
                  weight={activeTab === 'today' ? 'fill' : 'regular'}
                />
              </TouchableOpacity>
              <Text
                style={[
                  typography.labelSm,
                  {
                    color: activeTab === 'today' ? accentColor : colors.text.secondary,
                    marginTop: 2,
                    fontSize: 10,
                  },
                ]}
              >
                Today
              </Text>
            </View>

            {/* Right two tabs */}
            {TRACKER_TABS.slice(2).map(tab => (
              <NavTab
                key={tab.key}
                tab={tab}
                isActive={activeTab === tab.key}
                accentColor={accentColor}
                badgeCount={getBadgeCount(tab.key)}
                onPress={() => onTabPress(tab.key)}
              />
            ))}
          </>
        ) : (
          // COACH — 4-part flat
          COACH_TABS.map(tab => (
            <NavTab
              key={tab.key}
              tab={tab}
              isActive={activeTab === tab.key}
              accentColor={accentColor}
              badgeCount={getBadgeCount(tab.key)}
              onPress={() => onTabPress(tab.key)}
            />
          ))
        )}
      </View>
    </View>
  )
}

// Internal NavTab component
function NavTab({
  tab,
  isActive,
  accentColor,
  badgeCount,
  onPress,
}: {
  tab: TabItem
  isActive: boolean
  accentColor: string
  badgeCount: number
  onPress: () => void
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 }}
    >
      <View style={{ position: 'relative' }}>
        <tab.Icon
          size={iconSizes.sm}
          color={isActive ? accentColor : colors.text.secondary}
          weight={isActive ? 'fill' : 'regular'}
        />
        {/* Badge */}
        {badgeCount > 0 && (
          <View
            style={{
              position: 'absolute',
              top: -4,
              right: -6,
              minWidth: 16,
              height: 16,
              borderRadius: 8,
              backgroundColor: accentColor,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 3,
            }}
          >
            <Text
              style={{
                color: colors.text.inverse,
                fontSize: 9,
                fontFamily: 'DMSans_700Bold',
              }}
            >
              {badgeCount > 99 ? '99+' : badgeCount}
            </Text>
          </View>
        )}
      </View>
      <Text
        style={[
          {
            fontSize: 10,
            fontFamily: isActive ? 'DMSans_500Medium' : 'DMSans_400Regular',
            color: isActive ? accentColor : colors.text.secondary,
          },
        ]}
      >
        {tab.label}
      </Text>
    </TouchableOpacity>
  )
}
```

---

*Document version: 1.0 — last updated May 2026*
*Next: CHAT.md — MessageBubble, CoachNoteCard*
