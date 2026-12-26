export const ACCENTS = {
  violet: { name: 'Violet', primary: '#8b5cf6', secondary: '#22d3ee' },
  blue: { name: 'Ocean', primary: '#3b82f6', secondary: '#22d3ee' },
  pink: { name: 'Rose', primary: '#ec4899', secondary: '#a855f7' },
  emerald: { name: 'Emerald', primary: '#10b981', secondary: '#22d3ee' },
  orange: { name: 'Sunset', primary: '#f97316', secondary: '#ec4899' },
}

export function hexToRgba(hex, alpha) {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`
}
