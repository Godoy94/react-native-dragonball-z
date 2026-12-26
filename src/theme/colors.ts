export const colors = {
  background: '#140b04',
  surface: '#22150a',
  surfaceAlt: '#2f1e0e',
  border: '#4a3116',
  text: '#fff6ea',
  textMuted: '#c9a984',
  primary: '#f97316',
  primarySoft: '#4a2608',
  onPrimary: '#1a0d02',
  accent: '#facc15',
  success: '#4ade80',
  successSoft: '#12361f',
  danger: '#fb7185',
  dangerSoft: '#451a2b',
  headerBackground: '#1c1006',
} as const

export type Palette = typeof colors
