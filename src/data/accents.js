// Accent colors. Each has a light-theme value and, where it needs one, a dark-theme value.
// primary: buttons and fills; secondary: icons, links and highlighted words; on: text on primary.
export const ACCENTS = {
  terra: {
    name: 'Terra',
    primary: '#c6613f',
    secondary: '#b9532f',
    dark: { primary: '#d4734f', secondary: '#e08b6a' },
  },
  kara: {
    name: 'Kara',
    primary: '#1f1e1b',
    secondary: '#1f1e1b',
    soft: 'rgba(31, 30, 27, 0.08)',
    dark: { primary: '#ece9e0', secondary: '#ece9e0', on: '#1f1e1b', soft: 'rgba(236, 233, 224, 0.1)' },
  },
  issykkul: {
    name: 'Issyk-Kul',
    primary: '#2b6fa8',
    secondary: '#245f91',
    dark: { primary: '#4b8fcc', secondary: '#7fb2e0' },
  },
  archa: {
    name: 'Archa',
    primary: '#3d7350',
    secondary: '#336344',
    dark: { primary: '#4f8f64', secondary: '#86c09a' },
  },
  tun: {
    name: 'Tun',
    primary: '#6a4fb0',
    secondary: '#5a4199',
    dark: { primary: '#8268c9', secondary: '#b3a1e6' },
  },
}

export const DEFAULT_ACCENT = 'terra'

export function hexToRgba(hex, alpha) {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`
}

/** The accent's values for a theme ('light' or 'dark'). */
export function accentFor(accent, theme) {
  const a = { ...accent, ...(theme === 'dark' ? accent.dark : null) }
  return {
    primary: a.primary,
    secondary: a.secondary,
    on: a.on ?? '#ffffff',
    soft: a.soft ?? hexToRgba(a.primary, 0.12),
  }
}
