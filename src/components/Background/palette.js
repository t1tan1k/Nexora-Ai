const FALLBACK = { primary: [192, 57, 43], secondary: [212, 160, 23] }

function parseHex(value, fallback) {
  const hex = value.trim().replace('#', '')
  if (!/^[0-9a-f]{6}$/i.test(hex)) return fallback
  const n = parseInt(hex, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** Accent colors and theme as set on <html> by AppProvider. */
export function readPalette() {
  const root = document.documentElement
  const css = getComputedStyle(root)
  return {
    primary: parseHex(css.getPropertyValue('--primary'), FALLBACK.primary),
    secondary: parseHex(css.getPropertyValue('--secondary'), FALLBACK.secondary),
    light: root.dataset.theme === 'light',
  }
}

/** Calls onChange whenever the theme or accent changes. Returns a cleanup function. */
export function watchPalette(onChange) {
  const observer = new MutationObserver(() => onChange(readPalette()))
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'data-theme'] })
  return () => observer.disconnect()
}
