/**
 * Design system tokens for LifePulse dark-first Android dashboard.
 */
export const colors = {
  bg: '#0B0F17',
  surface: '#131A26',
  surfaceElevated: '#1A2333',
  surfaceMuted: '#101622',
  border: '#243044',
  borderLight: '#2E3D56',

  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',

  primary: '#38BDF8',
  primarySoft: 'rgba(56, 189, 248, 0.14)',

  habits: '#22C55E',
  habitsSoft: 'rgba(34, 197, 94, 0.14)',

  expenses: '#F59E0B',
  expensesSoft: 'rgba(245, 158, 11, 0.14)',

  fitness: '#8B5CF6',
  fitnessSoft: 'rgba(139, 92, 246, 0.15)',

  hydration: '#06B6D4',
  hydrationSoft: 'rgba(6, 182, 212, 0.14)',

  danger: '#FB7185',
  dangerSoft: 'rgba(251, 113, 133, 0.14)',

  success: '#10B981',
  warning: '#FBBF24',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;
