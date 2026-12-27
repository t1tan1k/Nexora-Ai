// Nomad palettes: a felt color plus gold, like shyrdak carpets. The first one is the default.
// `soft` (optional) is the tint for active chips and tabs; a near-black felt needs a gold tint instead.
export const ACCENTS = {
  kara: { name: 'Kara', primary: '#1b1311', secondary: '#d4a017', soft: 'rgba(212, 160, 23, 0.14)' },
  kyzyl: { name: 'Kyzyl', primary: '#c0392b', secondary: '#d4a017' },
  asman: { name: 'Asman', primary: '#1f8a9a', secondary: '#d4a017' },
  jashyl: { name: 'Jashyl', primary: '#3f8f4f', secondary: '#e0b341' },
  kok: { name: 'Kok', primary: '#3654a8', secondary: '#d4a017' },
  kun: { name: 'Kun', primary: '#e07b24', secondary: '#b3261e' },
  kyzgaldak: { name: 'Kyzgaldak', primary: '#d63a5e', secondary: '#e0b341' },
  issykkul: { name: 'Issyk-Kul', primary: '#2b7bb9', secondary: '#5fd3c4' },
  archa: { name: 'Archa', primary: '#2f5d3a', secondary: '#c9a227' },
  kumush: { name: 'Kumush', primary: '#7d8590', secondary: '#d9d4c7' },
  tun: { name: 'Tun', primary: '#5b3f8f', secondary: '#d4a017' },
}

export const DEFAULT_ACCENT = 'kara'

export function hexToRgba(hex, alpha) {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`
}
