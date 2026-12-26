export function uid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

export function timeAgo(ts) {
  if (!ts) return ''
  const sec = Math.max(0, Date.now() - ts) / 1000
  if (sec < 60) return 'just now'
  const min = Math.floor(sec / 60)
  if (min < 60) return `${min} min ago`
  const h = Math.floor(min / 60)
  if (h < 24) return `${h} h ago`
  const d = Math.floor(h / 24)
  if (d === 1) return 'yesterday'
  if (d < 7) return `${d} days ago`
  return new Date(ts).toLocaleDateString()
}

export function getGreeting() {
  const h = new Date().getHours()
  if (h < 5) return 'Good night'
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

export function todayLabel() {
  return new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
}

/** Messages per day for the last 7 days (oldest first). */
export function messagesByDay(chats) {
  const days = []
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  for (let i = 6; i >= 0; i--) {
    const d = new Date(start)
    d.setDate(start.getDate() - i)
    days.push({
      from: d.getTime(),
      to: d.getTime() + 86400000,
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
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
  const local = email.split('@')[0].replace(/[._-]+/g, ' ').trim()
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
