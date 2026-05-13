# Component Code — MISC
## Pakka — Consistency Tracker App — v1

---

## Usage Instructions

Paste CORE.md into your Gemini session first, then this file.
This file covers miscellaneous components used across onboarding, settings, and the Today screen.

Components in this file:
- EmptyState
- OnboardingStep
- LinkCodeDisplay
- TimeGradientBackground

---

## 1. EmptyState

```tsx
// components/EmptyState.tsx

import React from 'react'
import { View, Text, TouchableOpacity } from 'react-native'
import { colors, spacing, radius } from '../theme/theme'
import { typography } from '../theme/typography'

// Pass any Phosphor icon component as the icon prop
interface EmptyStateProps {
  Icon: React.ComponentType<{ size: number; color: string; weight: string }>
  heading: string
  body: string
  ctaLabel?: string
  onCta?: () => void
  accentColor?: string
}

export function EmptyState({
  Icon,
  heading,
  body,
  ctaLabel,
  onCta,
  accentColor = colors.accent.tracker,
}: EmptyStateProps) {
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: spacing.xl,
        paddingVertical: spacing.xxxl,
      }}
    >
      {/* Icon */}
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: colors.background.elevated,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: spacing.lg,
        }}
      >
        <Icon size={32} color={colors.text.secondary} weight="thin" />
      </View>

      {/* Heading */}
      <Text
        style={[
          typography.headingMd,
          { textAlign: 'center', marginBottom: spacing.xs },
        ]}
      >
        {heading}
      </Text>

      {/* Body */}
      <Text
        style={[
          typography.bodySm,
          { textAlign: 'center', lineHeight: 20 },
        ]}
      >
        {body}
      </Text>

      {/* CTA */}
      {ctaLabel && onCta && (
        <TouchableOpacity
          onPress={onCta}
          activeOpacity={0.75}
          style={{
            marginTop: spacing.lg,
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.sm,
            borderRadius: radius.full,
            backgroundColor: accentColor,
          }}
        >
          <Text
            style={[
              typography.labelLg,
              { color: colors.text.inverse },
            ]}
          >
            {ctaLabel}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  )
}
```

---

## 2. OnboardingStep

```tsx
// components/OnboardingStep.tsx

import React from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { colors, spacing, radius } from '../theme/theme'
import { typography } from '../theme/typography'

interface OnboardingStepProps {
  totalSteps: number
  currentStep: number
  heading: string
  children: React.ReactNode
  ctaLabel: string
  onCta: () => void
  skipLabel?: string
  onSkip?: () => void
  accentColor?: string
  isCtaLoading?: boolean
}

export function OnboardingStep({
  totalSteps,
  currentStep,
  heading,
  children,
  ctaLabel,
  onCta,
  skipLabel,
  onSkip,
  accentColor = colors.accent.tracker,
  isCtaLoading = false,
}: OnboardingStepProps) {
  const insets = useSafeAreaInsets()

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background.base,
          paddingTop: insets.top + spacing.lg,
          paddingBottom: insets.bottom + spacing.lg,
          paddingHorizontal: spacing.md,
        }}
      >
        {/* Progress dots */}
        <View
          className="flex-row justify-center gap-xs"
          style={{ marginBottom: spacing.xl }}
        >
          {Array.from({ length: totalSteps }).map((_, i) => (
            <View
              key={i}
              style={{
                width: i === currentStep - 1 ? 20 : 8,
                height: 8,
                borderRadius: 4,
                backgroundColor:
                  i < currentStep
                    ? accentColor
                    : colors.background.elevated,
                transition: 'width 0.3s',
              }}
            />
          ))}
        </View>

        {/* Heading */}
        <Text
          style={[
            typography.displayMd,
            { marginBottom: spacing.lg },
          ]}
        >
          {heading}
        </Text>

        {/* Content */}
        <ScrollView
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>

        {/* Actions */}
        <View style={{ gap: spacing.sm, marginTop: spacing.lg }}>
          {/* Primary CTA */}
          <TouchableOpacity
            onPress={onCta}
            disabled={isCtaLoading}
            activeOpacity={0.8}
            style={{
              backgroundColor: accentColor,
              borderRadius: radius.full,
              paddingVertical: spacing.sm + 4,
              alignItems: 'center',
              opacity: isCtaLoading ? 0.7 : 1,
            }}
          >
            <Text
              style={[typography.headingSm, { color: colors.text.inverse }]}
            >
              {isCtaLoading ? 'Just a moment...' : ctaLabel}
            </Text>
          </TouchableOpacity>

          {/* Skip link */}
          {skipLabel && onSkip && (
            <TouchableOpacity
              onPress={onSkip}
              activeOpacity={0.7}
              style={{ alignItems: 'center', paddingVertical: spacing.sm }}
            >
              <Text
                style={[typography.labelMd, { color: colors.text.secondary }]}
              >
                {skipLabel}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  )
}
```

---

## 3. LinkCodeDisplay

```tsx
// components/LinkCodeDisplay.tsx

import React, { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity } from 'react-native'
import { Copy, ArrowsClockwise } from 'phosphor-react-native'
import { colors, radius, spacing, shadows, iconSizes } from '../theme/theme'
import { typography } from '../theme/typography'

interface LinkCodeDisplayProps {
  code: string
  expiresAt: string
  onRegenerate: () => void
  onCopy: () => void
  accentColor?: string
}

function useCountdown(expiresAt: string): string {
  const [timeLeft, setTimeLeft] = useState('')

  useEffect(() => {
    function update() {
      const diff = new Date(expiresAt).getTime() - Date.now()
      if (diff <= 0) {
        setTimeLeft('Expired')
        return
      }
      const hours = Math.floor(diff / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      setTimeLeft(`Expires in ${hours}h ${minutes}m`)
    }

    update()
    const interval = setInterval(update, 60 * 1000)
    return () => clearInterval(interval)
  }, [expiresAt])

  return timeLeft
}

export function LinkCodeDisplay({
  code,
  expiresAt,
  onRegenerate,
  onCopy,
  accentColor = colors.accent.tracker,
}: LinkCodeDisplayProps) {
  const countdown = useCountdown(expiresAt)
  const isExpired = countdown === 'Expired'
  const codeChars = code.split('')

  return (
    <View
      style={[
        {
          backgroundColor: colors.background.card,
          borderRadius: radius.lg,
          padding: spacing.lg,
          alignItems: 'center',
          gap: spacing.md,
        },
        shadows.sm,
      ]}
    >
      {/* Label */}
      <Text style={[typography.labelMd, { color: colors.text.secondary }]}>
        Share this code with your coach
      </Text>

      {/* Code display */}
      <View className="flex-row gap-sm">
        {codeChars.map((char, i) => (
          <View
            key={i}
            style={{
              width: 40,
              height: 52,
              borderRadius: radius.md,
              backgroundColor: isExpired
                ? colors.background.elevated
                : colors.background.base,
              borderWidth: 1.5,
              borderColor: isExpired ? colors.border.default : accentColor,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text
              style={[
                typography.numberMd,
                {
                  color: isExpired ? colors.text.disabled : colors.text.primary,
                  fontFamily: 'DMSans_700Bold',
                  letterSpacing: 2,
                },
              ]}
            >
              {char}
            </Text>
          </View>
        ))}
      </View>

      {/* Countdown */}
      <Text
        style={[
          typography.caption,
          { color: isExpired ? colors.feedback.error : colors.text.secondary },
        ]}
      >
        {countdown}
      </Text>

      {/* Action buttons */}
      <View className="flex-row gap-sm">
        {/* Copy */}
        <TouchableOpacity
          onPress={onCopy}
          disabled={isExpired}
          activeOpacity={0.75}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.xs,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.xs + 2,
            borderRadius: radius.full,
            borderWidth: 1,
            borderColor: isExpired ? colors.border.default : accentColor,
            opacity: isExpired ? 0.4 : 1,
          }}
        >
          <Copy size={iconSizes.xs} color={accentColor} weight="regular" />
          <Text style={[typography.labelMd, { color: accentColor }]}>Copy</Text>
        </TouchableOpacity>

        {/* Regenerate */}
        <TouchableOpacity
          onPress={onRegenerate}
          activeOpacity={0.75}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.xs,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.xs + 2,
            borderRadius: radius.full,
            backgroundColor: accentColor,
          }}
        >
          <ArrowsClockwise
            size={iconSizes.xs}
            color={colors.text.inverse}
            weight="regular"
          />
          <Text
            style={[typography.labelMd, { color: colors.text.inverse }]}
          >
            Regenerate
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}
```

---

## 4. TimeGradientBackground

```tsx
// components/TimeGradientBackground.tsx
// Animates the Today screen background between morning and evening tones
// based on the current hour of day.

import React from 'react'
import { View } from 'react-native'
import { MotiView } from 'moti'
import { colors } from '../theme/theme'

interface TimeGradientBackgroundProps {
  currentHour: number   // 0–23
  children: React.ReactNode
}

// Map hour to background colour
function getBackgroundColor(hour: number): string {
  if (hour >= 6 && hour < 9) {
    // Early morning — warm
    return colors.gradient.morningWarm     // #F7F5EE
  }
  if (hour >= 9 && hour < 12) {
    // Late morning — transitioning to neutral
    return '#F7F6F8'
  }
  if (hour >= 12 && hour < 17) {
    // Afternoon — neutral base
    return colors.gradient.neutral          // #F7F6FA
  }
  if (hour >= 17 && hour < 20) {
    // Early evening — beginning to deepen
    return '#EEE8F6'
  }
  if (hour >= 20 && hour < 22) {
    // Evening — deeper
    return '#2E2850'
  }
  if (hour >= 22 || hour < 6) {
    // Night — deep dusk
    return colors.gradient.eveningDeep     // #2A2440
  }
  return colors.gradient.neutral
}

// Map hour to text colour (light text on dark backgrounds)
export function useTextColorForHour(hour: number): string {
  if (hour >= 20 || hour < 6) return colors.text.inverse
  return colors.text.primary
}

export function TimeGradientBackground({
  currentHour,
  children,
}: TimeGradientBackgroundProps) {
  const bgColor = getBackgroundColor(currentHour)

  return (
    <MotiView
      animate={{ backgroundColor: bgColor }}
      transition={{ type: 'timing', duration: 2000 }}
      style={{ flex: 1 }}
    >
      {children}
    </MotiView>
  )
}

// Usage in today.jsx:
//
// import { TimeGradientBackground, useTextColorForHour } from '../components/TimeGradientBackground'
// import { getCurrentHour } from '../utils/dateUtils'
//
// const hour = getCurrentHour()
// const textColor = useTextColorForHour(hour)
//
// return (
//   <TimeGradientBackground currentHour={hour}>
//     <SafeAreaView style={{ flex: 1 }}>
//       ... screen content, pass textColor to header text elements
//     </SafeAreaView>
//   </TimeGradientBackground>
// )
```

---

*Document version: 1.0 — last updated May 2026*
*All component files complete. See COMPONENT_SPEC.md for design reference.*
