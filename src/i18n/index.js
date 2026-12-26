import en from './en'
import ru from './ru'
import kg from './kg'

export const DICTS = { en, ru, kg }

export const LANGS = [
  { code: 'kg', short: 'KG', label: 'Кыргызча', flag: '🇰🇬', html: 'ky' },
  { code: 'ru', short: 'RU', label: 'Русский', flag: '🇷🇺', html: 'ru' },
  { code: 'en', short: 'EN', label: 'English', flag: '🇬🇧', html: 'en' },
]

export function detectLang() {
  const nav = (typeof navigator !== 'undefined' && navigator.language) || 'en'
  if (nav.startsWith('ky')) return 'kg'
  if (nav.startsWith('ru')) return 'ru'
  return 'en'
}
