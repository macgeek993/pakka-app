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