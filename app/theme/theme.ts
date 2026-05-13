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