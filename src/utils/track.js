import { supabase } from '../lib/supabase'
import { uid } from './helpers'

const VISITOR_KEY = 'nexora:visitor'
let lastView = { path: '', at: 0 }
let referrerSent = false

/** Anonymous random id for this browser, so the admin panel can count unique visitors. */
export function visitorId() {
  try {
    let id = localStorage.getItem(VISITOR_KEY)
    if (!id) {
      id = uid()
      localStorage.setItem(VISITOR_KEY, id)
    }
    return id
  } catch {
    return 'no-storage-' + uid().slice(0, 8)
  }
}

function device() {
  const w = window.innerWidth
  return w < 768 ? 'mobile' : w < 1100 ? 'tablet' : 'desktop'
}

function externalReferrer() {
  if (referrerSent) return null
  referrerSent = true
  try {
    const host = document.referrer ? new URL(document.referrer).host : ''
    return host && host !== location.host ? host.slice(0, 300) : null
  } catch {
    return null
  }
}

/** Logs one page view. Never throws: analytics must not break the site. */
export function trackView(path, userId, lang) {
  const now = Date.now()
  if (path === lastView.path && now - lastView.at < 1500) return // StrictMode / double renders
  lastView = { path, at: now }
  supabase
    .from('page_views')
    .insert({ visitor_id: visitorId(), user_id: userId ?? null, path: path.slice(0, 200), referrer: externalReferrer(), lang, device: device() })
    .then(
      () => {},
      () => {},
    )
}

export function trackChatMessage(userId) {
  supabase
    .from('events')
    .insert({ type: 'chat_message', visitor_id: visitorId(), user_id: userId ?? null })
    .then(
      () => {},
      () => {},
    )
}
