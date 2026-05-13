// statusUtils.ts — shared status logic used across components

import { colors } from '../theme/theme'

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