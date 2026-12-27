export function uid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

export function timeAgo(ts, t) {
  if (!ts) return ''
  const sec = Math.max(0, Date.now() - ts) / 1000
  if (sec < 60) return t.time.justNow
  const min = Math.floor(sec / 60)
  if (min < 60) return t.time.min(min)
  const h = Math.floor(min / 60)
  if (h < 24) return t.time.hours(h)
  const d = Math.floor(h / 24)
  if (d === 1) return t.time.yesterday
  if (d < 7) return t.time.days(d)
  return shortDate(ts, t.locale)
}

/** 27.01.2027 — written out by hand for Kyrgyz, because some browsers (Safari) format 'ky-KG' dates wrongly. */
export function shortDate(value, locale) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  if (!locale || locale.startsWith('ky')) {
    const pad = (n) => String(n).padStart(2, '0')
    return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`
  }
  return d.toLocaleDateString(locale)
}

/** 'night' | 'morning' | 'afternoon' | 'evening' */
export function getGreeting() {
  const h = new Date().getHours()
  if (h < 5) return 'night'
  if (h < 12) return 'morning'
  if (h < 18) return 'afternoon'
  return 'evening'
}

export function todayLabel(locale) {
  return new Date().toLocaleDateString(locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

/** Messages per day for the last 7 days (oldest first). */
export function messagesByDay(chats, locale) {
  const days = []
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  for (let i = 6; i >= 0; i--) {
    const d = new Date(start)
    d.setDate(start.getDate() - i)
    days.push({
      from: d.getTime(),
      to: d.getTime() + 86400000,
      label: d.toLocaleDateString(locale, { weekday: 'short' }),
      count: 0,
      today: i === 0,
    })
  }
  chats.forEach((chat) =>
    chat.messages.forEach((m) => {
      if (m.sender !== 'user') return
      const day = days.find((x) => m.createdAt >= x.from && m.createdAt < x.to)
      if (day) day.count++
    }),
  )
  return days
}

export function initials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('') || '?'
  )
}

export function nameFromEmail(email) {
  const local = email
    .split('@')[0]
    .replace(/[._-]+/g, ' ')
    .trim()
  return local ? local.replace(/\b\w/g, (c) => c.toUpperCase()) : 'User'
}

/** Mouse-follow glow for `.spotlight` cards. */
export function spotlightMove(e) {
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  el.style.setProperty('--x', `${e.clientX - r.left}px`)
  el.style.setProperty('--y', `${e.clientY - r.top}px`)
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function makeMessage(sender, text) {
  return { id: uid(), sender, text, createdAt: Date.now() }
}
