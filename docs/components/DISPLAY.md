# Component Code — DISPLAY
## Pakka — Consistency Tracker App — v1

---

## Usage Instructions

Paste CORE.md into your Gemini session first, then this file.
This file covers all data display components used on the Week, Insights, and Dashboard screens.

Components in this file:
- GridCell
- WeekGrid
- HeatMapCell
- StreakCell
- SummaryCard
- ConsistencyBar

---

## 1. GridCell

```tsx
// components/GridCell.tsx

import React from 'react'
import { TouchableOpacity, Text, View } from 'react-native'
import { MotiView } from 'moti'
import {
  getStatusColor,
  getSpectrumColor,
  HabitStatus,
  InputType,
} from '../utils/statusUtils'
import { colors, layout, radius } from '../theme/theme'
import { typography } from '../theme/typography'

interface GridCellProps {
  status: HabitStatus
  numericPercent?: number | null
  value?: string | null
  isToday: boolean
  inputType: InputType
  variant: 'compressed' | 'expanded'
  onTap: () => void
}

export function GridCell({
  status,
  numericPercent,
  value,
  isToday,
  inputType,
  variant,
  onTap,
}: GridCellProps) {
  const cellSize =
    variant === 'compressed' ? layout.gridCellSize : layout.gridCellSizeExpanded

  const bgColor =
    inputType === 'numeric' && numericPercent !== undefined && numericPercent !== null
      ? getSpectrumColor(numericPercent)
      : getStatusColor(status)

  return (
    <TouchableOpacity onPress={onTap} activeOpacity={0.75}>
      <MotiView
        animate={{ backgroundColor: bgColor }}
        transition={{ type: 'timing', duration: 300 }}
        style={{
          width: cellSize,
          height: cellSize,
          borderRadius: radius.sm,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: isToday ? 1.5 : 0,
          borderColor: isToday ? colors.accent.tracker : 'transparent',
        }}
      >
        {variant === 'expanded' && value && (
          <Text
            style={[
              typography.labelSm,
              {
                color:
                  status === 'met' || status === 'partial'
                    ? colors.text.primary
                    : colors.text.secondary,
                fontSize: 10,
              },
            ]}
            numberOfLines={1}
          >
            {value}
          </Text>
        )}
      </MotiView>
    </TouchableOpacity>
  )
}
```

---

## 2. WeekGrid

```tsx
// components/WeekGrid.tsx

import React from 'react'
import { View, Text, ScrollView, TouchableOpacity } from 'react-native'
import { GridCell } from './GridCell'
import { colors, layout, spacing } from '../theme/theme'
import { typography } from '../theme/typography'
import { HabitStatus, InputType } from '../utils/statusUtils'
import { getDayIndex, getTodayString } from '../utils/dateUtils'

interface Habit {
  id: string
  label: string
  icon: string
  inputType: InputType
  goalThreshold?: number | null
}

interface HabitLog {
  habitId: string
  logDate: string
  primaryValue: string | null
  status: HabitStatus
  statusIsOverridden: boolean
}

interface WeekGridProps {
  habits: Habit[]
  logs: HabitLog[]
  weekDates: Date[]
  variant: 'compressed' | 'expanded'
  onCellTap: (habitId: string, date: Date) => void
  onRowTap: (habitId: string) => void
  onColumnTap: (date: Date) => void
}

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

export function WeekGrid({
  habits,
  logs,
  weekDates,
  variant,
  onCellTap,
  onRowTap,
  onColumnTap,
}: WeekGridProps) {
  const today = getTodayString()

  function getLog(habitId: string, date: Date): HabitLog | undefined {
    const dateStr = date.toISOString().slice(0, 10)
    return logs.find(l => l.habitId === habitId && l.logDate === dateStr)
  }

  function getNumericPercent(habit: Habit, log: HabitLog | undefined): number | null {
    if (habit.inputType !== 'numeric' || !log?.primaryValue || !habit.goalThreshold) {
      return null
    }
    return Math.round((parseFloat(log.primaryValue) / habit.goalThreshold) * 100)
  }

  const cellSize =
    variant === 'compressed' ? layout.gridCellSize : layout.gridCellSizeExpanded
  const labelWidth = 72

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View>
        {/* Column headers */}
        <View className="flex-row" style={{ paddingLeft: labelWidth }}>
          {weekDates.map((date, i) => {
            const dateStr = date.toISOString().slice(0, 10)
            const isToday = dateStr === today
            return (
              <TouchableOpacity
                key={i}
                onPress={() => onColumnTap(date)}
                style={{
                  width: cellSize,
                  marginHorizontal: 2,
                  alignItems: 'center',
                  paddingBottom: 8,
                }}
              >
                <Text
                  style={[
                    typography.labelSm,
                    {
                      color: isToday ? colors.accent.tracker : colors.text.secondary,
                      fontFamily: isToday ? 'DMSans_700Bold' : 'DMSans_400Regular',
                    },
                  ]}
                >
                  {DAY_LABELS[i]}
                </Text>
              </TouchableOpacity>
            )
          })}
        </View>

        {/* Habit rows */}
        {habits.map(habit => (
          <TouchableOpacity
            key={habit.id}
            onPress={() => onRowTap(habit.id)}
            activeOpacity={0.8}
          >
            <View
              className="flex-row items-center"
              style={{ marginBottom: 4 }}
            >
              {/* Habit label */}
              <View
                className="flex-row items-center gap-xs"
                style={{ width: labelWidth, paddingRight: 8 }}
              >
                <Text style={{ fontSize: 14 }}>{habit.icon}</Text>
                <Text
                  style={[typography.labelSm, { color: colors.text.secondary }]}
                  numberOfLines={1}
                >
                  {habit.label}
                </Text>
              </View>

              {/* Cells */}
              {weekDates.map((date, i) => {
                const dateStr = date.toISOString().slice(0, 10)
                const isToday = dateStr === today
                const log = getLog(habit.id, date)
                const numericPercent = getNumericPercent(habit, log)

                return (
                  <View key={i} style={{ marginHorizontal: 2 }}>
                    <GridCell
                      status={log?.status ?? null}
                      numericPercent={numericPercent}
                      value={variant === 'expanded' ? log?.primaryValue ?? null : null}
                      isToday={isToday}
                      inputType={habit.inputType}
                      variant={variant}
                      onTap={() => onCellTap(habit.id, date)}
                    />
                  </View>
                )
              })}
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  )
}
```

---

## 3. HeatMapCell

```tsx
// components/HeatMapCell.tsx

import React from 'react'
import { TouchableOpacity, Text } from 'react-native'
import { MotiView } from 'moti'
import { getSpectrumColor } from '../utils/statusUtils'
import { colors, layout, radius } from '../theme/theme'
import { typography } from '../theme/typography'

interface HeatMapCellProps {
  date: Date
  completionPercent: number | null
  isToday: boolean
  onTap: (date: Date) => void
}

export function HeatMapCell({
  date,
  completionPercent,
  isToday,
  onTap,
}: HeatMapCellProps) {
  const bgColor =
    completionPercent === null
      ? colors.status.notLogged
      : getSpectrumColor(completionPercent)

  const dayNumber = date.getDate()

  return (
    <TouchableOpacity onPress={() => onTap(date)} activeOpacity={0.75}>
      <MotiView
        animate={{ backgroundColor: bgColor }}
        transition={{ type: 'timing', duration: 300 }}
        style={{
          width: layout.heatMapCellSize,
          height: layout.heatMapCellSize,
          borderRadius: radius.sm,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: isToday ? 1.5 : 0,
          borderColor: isToday ? colors.accent.tracker : 'transparent',
          margin: 2,
        }}
      >
        <Text
          style={[
            typography.caption,
            {
              color:
                completionPercent !== null && completionPercent >= 51
                  ? colors.text.primary
                  : colors.text.secondary,
              fontSize: 9,
            },
          ]}
        >
          {dayNumber}
        </Text>
      </MotiView>
    </TouchableOpacity>
  )
}
```

---

## 4. StreakCell

```tsx
// components/StreakCell.tsx

import React from 'react'
import { TouchableOpacity } from 'react-native'
import { MotiView } from 'moti'
import { getSpectrumColor } from '../utils/statusUtils'
import { colors, layout, radius } from '../theme/theme'

interface StreakCellProps {
  weekStartDate: Date
  habitId: string
  completionPercent: number | null
  onTap: (weekStartDate: Date, habitId: string) => void
}

export function StreakCell({
  weekStartDate,
  habitId,
  completionPercent,
  onTap,
}: StreakCellProps) {
  const bgColor =
    completionPercent === null
      ? colors.status.notLogged
      : getSpectrumColor(completionPercent)

  return (
    <TouchableOpacity
      onPress={() => onTap(weekStartDate, habitId)}
      activeOpacity={0.75}
    >
      <MotiView
        animate={{ backgroundColor: bgColor }}
        transition={{ type: 'timing', duration: 300 }}
        style={{
          width: layout.streakCellWidth,
          height: layout.streakCellHeight,
          borderRadius: radius.sm,
          margin: 2,
        }}
      />
    </TouchableOpacity>
  )
}
```

---

## 5. SummaryCard

```tsx
// components/SummaryCard.tsx

import React from 'react'
import { View, Text } from 'react-native'
import { colors, radius, shadows, spacing } from '../theme/theme'
import { typography } from '../theme/typography'

interface SummaryCardProps {
  label: string
  value: number | string
  unit?: string
  change?: number
  changeDirection?: 'up' | 'down' | 'neutral'
}

export function SummaryCard({
  label,
  value,
  unit,
  change,
  changeDirection = 'neutral',
}: SummaryCardProps) {
  const changeColor =
    changeDirection === 'up'
      ? colors.status.met
      : changeDirection === 'down'
      ? colors.status.missed
      : colors.text.secondary

  const changePrefix =
    change !== undefined && change > 0 ? '+' : ''

  return (
    <View
      style={[
        {
          backgroundColor: colors.background.card,
          borderRadius: radius.lg,
          padding: spacing.md,
          flex: 1,
          minWidth: 140,
        },
        shadows.sm,
      ]}
    >
      <Text style={[typography.labelMd, { marginBottom: 4 }]}>{label}</Text>

      <View className="flex-row items-end gap-xs">
        <Text style={typography.numberLg}>{value}</Text>
        {unit && (
          <Text
            style={[
              typography.labelMd,
              { color: colors.text.secondary, marginBottom: 3 },
            ]}
          >
            {unit}
          </Text>
        )}
      </View>

      {change !== undefined && (
        <Text
          style={[
            typography.caption,
            { color: changeColor, marginTop: 4 },
          ]}
        >
          {changePrefix}{change} vs last week
        </Text>
      )}
    </View>
  )
}
```

---

## 6. ConsistencyBar

```tsx
// components/ConsistencyBar.tsx

import React from 'react'
import { View, Text } from 'react-native'
import { MotiView } from 'moti'
import { getSpectrumColor } from '../utils/statusUtils'
import { colors, radius, spacing } from '../theme/theme'
import { typography } from '../theme/typography'

interface ConsistencyBarProps {
  habit: { label: string; icon: string }
  percent: number
  previousPercent?: number
}

export function ConsistencyBar({
  habit,
  percent,
  previousPercent,
}: ConsistencyBarProps) {
  const barColor = getSpectrumColor(percent)
  const clampedPercent = Math.min(Math.max(percent, 0), 100)
  const clampedPrevious =
    previousPercent !== undefined
      ? Math.min(Math.max(previousPercent, 0), 100)
      : undefined

  return (
    <View className="flex-row items-center gap-sm" style={{ marginBottom: 10 }}>
      {/* Icon + label */}
      <View className="flex-row items-center gap-xs" style={{ width: 88 }}>
        <Text style={{ fontSize: 14 }}>{habit.icon}</Text>
        <Text
          style={[typography.labelSm, { color: colors.text.secondary }]}
          numberOfLines={1}
        >
          {habit.label}
        </Text>
      </View>

      {/* Bar track */}
      <View
        style={{
          flex: 1,
          height: 8,
          backgroundColor: colors.background.elevated,
          borderRadius: radius.full,
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {/* Previous week ghost bar */}
        {clampedPrevious !== undefined && (
          <View
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: `${clampedPrevious}%`,
              backgroundColor: colors.border.default,
              borderRadius: radius.full,
            }}
          />
        )}

        {/* Current bar */}
        <MotiView
          from={{ width: '0%' }}
          animate={{ width: `${clampedPercent}%` }}
          transition={{ type: 'timing', duration: 600, delay: 100 }}
          style={{
            height: '100%',
            backgroundColor: barColor,
            borderRadius: radius.full,
          }}
        />
      </View>

      {/* Percentage */}
      <Text
        style={[typography.labelSm, { width: 32, textAlign: 'right' }]}
      >
        {percent}%
      </Text>
    </View>
  )
}
```

---

*Document version: 1.0 — last updated May 2026*
*Next: SHELL.md — BottomNavBar, SideMenu, RoleToggle, CardPopup, OfflineIndicator*
