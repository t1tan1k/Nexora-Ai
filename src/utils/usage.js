const GUEST_USAGE_KEY = 'nexora:usage'
const today = () => new Date().toISOString().slice(0, 10)

/** A guest's usage today, kept in this browser (the server also counts per IP). */
export function readGuestUsage() {
  try {
    const u = JSON.parse(localStorage.getItem(GUEST_USAGE_KEY) || '{}')
    return u.day === today() ? { messages: u.messages ?? 0, images: u.images ?? 0 } : { messages: 0, images: 0 }
  } catch {
    return { messages: 0, images: 0 }
  }
}

export function writeGuestUsage(u) {
  try {
    localStorage.setItem(GUEST_USAGE_KEY, JSON.stringify({ day: today(), ...u }))
  } catch {
    /* storage disabled */
  }
}
