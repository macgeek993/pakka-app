# Component Code — LOGGING
## Pakka — Consistency Tracker App — v1

---

## Usage Instructions

Paste CORE.md into your Gemini session first, then this file.
This file covers all habit logging components used on the Today screen.

Components in this file:
- HabitRow
- StatusDot
- FractionSelector
- SelectorChips
- CheatMealCounter

---

## 1. StatusDot

```tsx
// components/StatusDot.tsx

import React, { useState } from 'react'
import { View, TouchableOpacity, Pressable } from 'react-native'
import { MotiView } from 'moti'
import { getStatusColor, getSpectrumColor, HabitStatus } from '../utils/statusUtils'
import { colors, radius } from '../theme/theme'

interface StatusDotProps {
  status: HabitStatus
  isOverridden: boolean
  numericPercent?: number
  onOverride: (status: 'met' | 'partial' | 'missed') => void
  size?: 'sm' | 'md'
}

const SIZE_MAP = { sm: 10, md: 12 }
const OVERRIDE_OPTIONS: HabitStatus[] = ['met', 'partial', 'missed']

export function StatusDot({
  status,
  isOverridden,
  numericPercent,
  onOverride,
  size = 'md',
}: StatusDotProps) {
  const [pickerVisible, setPickerVisible] = useState(false)
  const dotSize = SIZE_MAP[size]

  const dotColor = numericPercent !== undefined
    ? getSpectrumColor(numericPercent)
    : getStatusColor(status)

  return (
    <View className="items-center justify-center">
      {/* Main dot */}
      <TouchableOpacity onPress={() => setPickerVisible(true)} activeOpacity={0.7}>
        <MotiView
          animate={{ backgroundColor: dotColor, scale: pickerVisible ? 1.2 : 1 }}
          transition={{ type: 'timing', duration: 200 }}
          style={{
            width: dotSize,
            height: dotSize,
            borderRadius: dotSize / 2,
            borderWidth: isOverridden ? 1.5 : 0,
            borderColor: colors.text.secondary,
          }}
        />
      </TouchableOpacity>

      {/* Override picker */}
      {pickerVisible && (
        <>
          {/* Backdrop */}
          <Pressable
            className="absolute inset-0 z-10"
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}
            onPress={() => setPickerVisible(false)}
          />
          <MotiView
            from={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', damping: 20 }}
            className="absolute right-4 z-20 flex-row gap-2 bg-bg-card rounded-lg p-2"
            style={{ bottom: 20, elevation: 8 }}
          >
            {OVERRIDE_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option}
                onPress={() => {
                  onOverride(option as 'met' | 'partial' | 'missed')
                  setPickerVisible(false)
                }}
                className="items-center justify-center"
              >
                <View
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 12,
                    backgroundColor: getStatusColor(option),
                    borderWidth: status === option ? 2 : 0,
                    borderColor: colors.text.primary,
                  }}
                />
              </TouchableOpacity>
            ))}
          </MotiView>
        </>
      )}
    </View>
  )
}
```

---

## 2. FractionSelector

```tsx
// components/FractionSelector.tsx

import React from 'react'
import { View, TouchableOpacity, Text } from 'react-native'
import { colors, radius } from '../theme/theme'
import { typography } from '../theme/typography'

interface FractionSelectorProps {
  value: 0 | 0.5 | 1 | null
  onChange: (value: 0 | 0.5 | 1) => void
  disabled?: boolean
  accentColor?: string
}

const OPTIONS: { label: string; value: 0 | 0.5 | 1 }[] = [
  { label: '0', value: 0 },
  { label: '½', value: 0.5 },
  { label: '1', value: 1 },
]

export function FractionSelector({
  value,
  onChange,
  disabled = false,
  accentColor = colors.accent.tracker,
}: FractionSelectorProps) {
  return (
    <View className="flex-row rounded-full overflow-hidden border border-border-default">
      {OPTIONS.map((option, index) => {
        const isSelected = value === option.value
        const isFirst = index === 0
        const isLast = index === OPTIONS.length - 1

        return (
          <TouchableOpacity
            key={option.label}
            onPress={() => !disabled && onChange(option.value)}
            activeOpacity={0.7}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 6,
              backgroundColor: isSelected ? accentColor : 'transparent',
              borderRightWidth: isLast ? 0 : 1,
              borderRightColor: colors.border.default,
              opacity: disabled ? 0.4 : 1,
            }}
          >
            <Text
              style={[
                typography.labelMd,
                { color: isSelected ? colors.text.inverse : colors.text.secondary },
              ]}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        )
      })}
    </View>
  )
}
```

---

## 3. SelectorChips

```tsx
// components/SelectorChips.tsx

import React from 'react'
import { View, TouchableOpacity, Text } from 'react-native'
import { colors } from '../theme/theme'
import { typography } from '../theme/typography'

interface SelectorChipsProps {
  options: string[]
  selected: string | null
  onChange: (selected: string) => void
  disabled?: boolean
  accentColor?: string
}

export function SelectorChips({
  options,
  selected,
  onChange,
  disabled = false,
  accentColor = colors.accent.tracker,
}: SelectorChipsProps) {
  return (
    <View className="flex-row flex-wrap gap-xs">
      {options.map((option) => {
        const isSelected = selected === option
        return (
          <TouchableOpacity
            key={option}
            onPress={() => !disabled && onChange(option)}
            activeOpacity={0.7}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 5,
              borderRadius: 9999,
              backgroundColor: isSelected ? accentColor : 'transparent',
              borderWidth: 1,
              borderColor: isSelected ? accentColor : colors.border.default,
              opacity: disabled ? 0.4 : 1,
            }}
          >
            <Text
              style={[
                typography.labelMd,
                {
                  color: isSelected
                    ? colors.text.inverse
                    : colors.text.secondary,
                },
              ]}
            >
              {option}
            </Text>
          </TouchableOpacity>
        )
      })}
    </View>
  )
}
```

---

## 4. CheatMealCounter

```tsx
// components/CheatMealCounter.tsx

import React from 'react'
import { View, TouchableOpacity, Text } from 'react-native'
import { Minus, Plus } from 'phosphor-react-native'
import { colors, radius, iconSizes } from '../theme/theme'
import { typography } from '../theme/typography'

interface CheatMealCounterProps {
  count: number
  onIncrement: () => void
  onDecrement: () => void
  max?: number
}

export function CheatMealCounter({
  count,
  onIncrement,
  onDecrement,
  max,
}: CheatMealCounterProps) {
  const canDecrement = count > 0
  const canIncrement = max === undefined || count < max

  return (
    <View className="flex-row items-center gap-md">
      <Text style={[typography.labelMd, { color: colors.text.secondary }]}>
        Cheat meals
      </Text>
      <View className="flex-row items-center gap-sm">
        {/* Minus button */}
        <TouchableOpacity
          onPress={onDecrement}
          disabled={!canDecrement}
          activeOpacity={0.7}
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: canDecrement ? colors.border.strong : colors.border.default,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: canDecrement ? 1 : 0.4,
          }}
        >
          <Minus
            size={iconSizes.xs}
            color={canDecrement ? colors.text.primary : colors.text.disabled}
            weight="regular"
          />
        </TouchableOpacity>

        {/* Count */}
        <Text style={[typography.numberMd, { minWidth: 24, textAlign: 'center' }]}>
          {count}
        </Text>

        {/* Plus button */}
        <TouchableOpacity
          onPress={onIncrement}
          disabled={!canIncrement}
          activeOpacity={0.7}
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: canIncrement ? colors.accent.tracker : colors.border.default,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: canIncrement ? 1 : 0.4,
          }}
        >
          <Plus
            size={iconSizes.xs}
            color={canIncrement ? colors.accent.tracker : colors.text.disabled}
            weight="regular"
          />
        </TouchableOpacity>
      </View>
    </View>
  )
}
```

---

## 5. HabitRow

```tsx
// components/HabitRow.tsx
// The primary logging row on the Today screen.
// Renders different input controls based on habit input type.

import React, { useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
} from 'react-native'
import { MotiView } from 'moti'
import { StatusDot } from './StatusDot'
import { FractionSelector } from './FractionSelector'
import { SelectorChips } from './SelectorChips'
import {
  calculateStatus,
  getNumericPercent,
  HabitStatus,
  InputType,
} from '../utils/statusUtils'
import { colors, layout, radius } from '../theme/theme'
import { typography } from '../theme/typography'

interface Habit {
  id: string
  label: string
  icon: string
  inputType: InputType
  goalThreshold?: number | null
  goalUnit?: string | null
  secondaryType?: 'note' | 'selector' | null
  secondaryOptions?: string[] | null
}

interface HabitLog {
  primaryValue: string | null
  secondaryValue: string | null
  status: HabitStatus
  statusIsOverridden: boolean
}

interface HabitRowProps {
  habit: Habit
  log?: HabitLog
  isToday: boolean
  accentColor?: string
  onLogChange: (primaryValue: string, secondaryValue?: string) => void
  onStatusOverride: (status: 'met' | 'partial' | 'missed') => void
}

export function HabitRow({
  habit,
  log,
  isToday,
  accentColor = colors.accent.tracker,
  onLogChange,
  onStatusOverride,
}: HabitRowProps) {
  const [numericInput, setNumericInput] = useState(log?.primaryValue ?? '')
  const [noteInput, setNoteInput] = useState(log?.secondaryValue ?? '')
  const [secondaryVisible, setSecondaryVisible] = useState(
    log?.primaryValue === 'true' &&
      (habit.secondaryType === 'note' || habit.secondaryType === 'selector')
  )

  const numericPercent =
    habit.inputType === 'numeric'
      ? getNumericPercent(log?.primaryValue ?? null, habit.goalThreshold ?? null)
      : undefined

  const autoStatus = calculateStatus(
    habit.inputType,
    log?.primaryValue ?? null,
    habit.goalThreshold
  )

  const displayStatus = log?.statusIsOverridden ? log.status : autoStatus

  // --- Boolean toggle ---
  function handleBooleanToggle() {
    const current = log?.primaryValue === 'true'
    const next = !current
    onLogChange(String(next))
    if (habit.secondaryType) setSecondaryVisible(next)
  }

  // --- Numeric input ---
  function handleNumericSubmit() {
    onLogChange(numericInput)
  }

  // --- Fraction ---
  function handleFractionChange(val: 0 | 0.5 | 1) {
    onLogChange(String(val))
  }

  // --- Selector chips ---
  function handleSelectorChange(val: string) {
    onLogChange(log?.primaryValue ?? 'true', val)
  }

  // --- Note input ---
  function handleNoteChange(val: string) {
    setNoteInput(val)
    onLogChange(log?.primaryValue ?? 'true', val)
  }

  return (
    <View
      style={{
        minHeight: layout.habitRowHeight,
        borderBottomWidth: 0.5,
        borderBottomColor: colors.border.default,
        paddingVertical: 10,
        paddingHorizontal: 0,
        opacity: isToday ? 1 : 0.6,
      }}
    >
      {/* Main row */}
      <View className="flex-row items-center justify-between">
        {/* Icon + Label */}
        <View className="flex-row items-center gap-sm flex-1">
          <Text style={{ fontSize: 20 }}>{habit.icon}</Text>
          <Text style={typography.labelLg}>{habit.label}</Text>
        </View>

        {/* Input control */}
        <View className="flex-row items-center gap-sm">
          {/* Boolean toggle */}
          {(habit.inputType === 'boolean' ||
            habit.inputType === 'boolean_with_note' ||
            habit.inputType === 'boolean_with_selector') && (
            <TouchableOpacity
              onPress={handleBooleanToggle}
              activeOpacity={0.7}
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor:
                  log?.primaryValue === 'true' ? accentColor : 'transparent',
                borderWidth: 1.5,
                borderColor:
                  log?.primaryValue === 'true'
                    ? accentColor
                    : colors.border.strong,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            />
          )}

          {/* Fraction selector */}
          {habit.inputType === 'fraction' && (
            <FractionSelector
              value={
                log?.primaryValue !== null && log?.primaryValue !== undefined
                  ? (parseFloat(log.primaryValue) as 0 | 0.5 | 1)
                  : null
              }
              onChange={handleFractionChange}
              accentColor={accentColor}
            />
          )}

          {/* Numeric input */}
          {habit.inputType === 'numeric' && (
            <View className="flex-row items-center gap-xs">
              <TextInput
                value={numericInput}
                onChangeText={setNumericInput}
                onBlur={handleNumericSubmit}
                keyboardType="decimal-pad"
                placeholder="—"
                placeholderTextColor={colors.text.disabled}
                style={[
                  typography.numberSm,
                  {
                    minWidth: 48,
                    textAlign: 'right',
                    borderBottomWidth: 1,
                    borderBottomColor: colors.border.default,
                    paddingBottom: 2,
                  },
                ]}
              />
              {habit.goalUnit && (
                <Text style={[typography.labelSm, { color: colors.text.secondary }]}>
                  {habit.goalUnit}
                </Text>
              )}
            </View>
          )}

          {/* Status dot */}
          <StatusDot
            status={displayStatus}
            isOverridden={log?.statusIsOverridden ?? false}
            numericPercent={numericPercent}
            onOverride={onStatusOverride}
          />
        </View>
      </View>

      {/* Secondary input — animates in when boolean is toggled on */}
      {habit.secondaryType && (
        <MotiView
          animate={{
            height: secondaryVisible ? 'auto' : 0,
            opacity: secondaryVisible ? 1 : 0,
          }}
          transition={{ type: 'spring', damping: 20 }}
          style={{ overflow: 'hidden' }}
        >
          <View style={{ paddingTop: 8, paddingLeft: 32 }}>
            {habit.secondaryType === 'note' && (
              <TextInput
                value={noteInput}
                onChangeText={handleNoteChange}
                placeholder={`What did you do? (optional)`}
                placeholderTextColor={colors.text.disabled}
                style={[
                  typography.bodySm,
                  {
                    borderBottomWidth: 0.5,
                    borderBottomColor: colors.border.default,
                    paddingBottom: 4,
                  },
                ]}
              />
            )}
            {habit.secondaryType === 'selector' &&
              habit.secondaryOptions && (
                <SelectorChips
                  options={habit.secondaryOptions}
                  selected={log?.secondaryValue ?? null}
                  onChange={handleSelectorChange}
                  accentColor={accentColor}
                />
              )}
          </View>
        </MotiView>
      )}
    </View>
  )
}
```

---

*Document version: 1.0 — last updated May 2026*
*Next: DISPLAY.md — WeekGrid, GridCell, HeatMapCell, StreakCell, SummaryCard, ConsistencyBar*
