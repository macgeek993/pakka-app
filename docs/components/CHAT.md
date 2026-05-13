# Component Code — CHAT
## Pakka — Consistency Tracker App — v1

---

## Usage Instructions

Paste CORE.md into your Gemini session first, then this file.
This file covers all chat and communication components.

Components in this file:
- MessageBubble
- CoachNoteCard

---

## 1. MessageBubble

```tsx
// components/MessageBubble.tsx

import React from 'react'
import { View, Text } from 'react-native'
import { colors, radius, spacing } from '../theme/theme'
import { typography } from '../theme/typography'

interface MessageBubbleProps {
  text: string
  timestamp: string
  variant: 'sent' | 'received'
  isRead?: boolean
  authorName?: string
  accentColor?: string
}

export function MessageBubble({
  text,
  timestamp,
  variant,
  isRead,
  authorName,
  accentColor = colors.accent.tracker,
}: MessageBubbleProps) {
  const isSent = variant === 'sent'

  return (
    <View
      style={{
        alignItems: isSent ? 'flex-end' : 'flex-start',
        marginBottom: spacing.sm,
        paddingHorizontal: spacing.md,
      }}
    >
      {/* Author name — received messages only */}
      {!isSent && authorName && (
        <Text
          style={[
            typography.labelSm,
            {
              color: colors.text.secondary,
              marginBottom: 3,
              marginLeft: spacing.xs,
            },
          ]}
        >
          {authorName}
        </Text>
      )}

      {/* Bubble */}
      <View
        style={{
          maxWidth: '78%',
          backgroundColor: isSent ? accentColor : colors.background.card,
          borderRadius: radius.lg,
          borderBottomRightRadius: isSent ? radius.sm : radius.lg,
          borderBottomLeftRadius: isSent ? radius.lg : radius.sm,
          paddingHorizontal: spacing.sm + 2,
          paddingVertical: spacing.xs + 2,
        }}
      >
        <Text
          style={[
            typography.bodyMd,
            {
              color: isSent ? colors.text.inverse : colors.text.primary,
            },
          ]}
        >
          {text}
        </Text>
      </View>

      {/* Timestamp + read receipt */}
      <View
        className="flex-row items-center gap-xs"
        style={{ marginTop: 3, marginHorizontal: spacing.xs }}
      >
        <Text style={typography.caption}>{timestamp}</Text>
        {isSent && isRead !== undefined && (
          <Text
            style={[
              typography.caption,
              { color: isRead ? accentColor : colors.text.disabled },
            ]}
          >
            {isRead ? '✓✓' : '✓'}
          </Text>
        )}
      </View>
    </View>
  )
}
```

---

## 2. CoachNoteCard

```tsx
// components/CoachNoteCard.tsx

import React from 'react'
import { View, Text, TouchableOpacity } from 'react-native'
import { MotiView } from 'moti'
import { NotePencil } from 'phosphor-react-native'
import { colors, radius, shadows, spacing, iconSizes } from '../theme/theme'
import { typography } from '../theme/typography'

interface CoachNoteCardProps {
  noteText: string | null
  weekLabel: string
  coachName: string
  isUnread: boolean
  context: 'today' | 'chat'
  onTap?: () => void
  accentColor?: string
}

export function CoachNoteCard({
  noteText,
  weekLabel,
  coachName,
  isUnread,
  context,
  onTap,
  accentColor = colors.accent.coach,
}: CoachNoteCardProps) {
  const isEmpty = !noteText
  const isCompact = context === 'today'

  return (
    <TouchableOpacity
      onPress={onTap}
      activeOpacity={onTap ? 0.75 : 1}
      disabled={!onTap}
    >
      <MotiView
        animate={{
          backgroundColor: isUnread
            ? `${accentColor}18`   // 10% opacity tint
            : colors.background.card,
        }}
        transition={{ type: 'timing', duration: 300 }}
        style={[
          {
            borderRadius: radius.lg,
            borderLeftWidth: 3,
            borderLeftColor: accentColor,
            padding: spacing.sm + 2,
            marginBottom: spacing.md,
          },
          shadows.sm,
        ]}
      >
        {/* Header row */}
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-xs">
            <NotePencil
              size={iconSizes.xs}
              color={accentColor}
              weight="regular"
            />
            <Text
              style={[
                typography.labelMd,
                { color: accentColor },
              ]}
            >
              {coachName}
            </Text>
          </View>

          <View className="flex-row items-center gap-xs">
            {isUnread && (
              <View
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: 3.5,
                  backgroundColor: accentColor,
                }}
              />
            )}
            <Text style={typography.caption}>{weekLabel}</Text>
          </View>
        </View>

        {/* Note text or placeholder */}
        <Text
          style={[
            isCompact ? typography.bodySm : typography.bodyMd,
            {
              color: isEmpty ? colors.text.disabled : colors.text.primary,
              marginTop: spacing.xs,
              fontStyle: isEmpty ? 'italic' : 'normal',
            },
          ]}
          numberOfLines={isCompact ? 2 : undefined}
        >
          {isEmpty
            ? "Your coach hasn't left a note this week yet."
            : noteText}
        </Text>

        {/* Tap hint — chat context only */}
        {!isCompact && !isEmpty && onTap && (
          <Text
            style={[
              typography.labelSm,
              { color: accentColor, marginTop: spacing.xs },
            ]}
          >
            Tap to reply →
          </Text>
        )}
      </MotiView>
    </TouchableOpacity>
  )
}
```

---

*Document version: 1.0 — last updated May 2026*
*Next: MISC.md — EmptyState, OnboardingStep, LinkCodeDisplay, TimeGradientBackground*
