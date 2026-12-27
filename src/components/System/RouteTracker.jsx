import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useApp } from '../../hooks/useApp'
import { trackView } from '../../utils/track'

/** Counts one page view per route change for the admin panel (no cookies, random visitor id). */
function RouteTracker() {
  const { pathname } = useLocation()
  const { user, authReady, lang } = useApp()
  const userId = user?.id

  useEffect(() => {
    if (!authReady) return
    trackView(pathname, userId, lang)
    // Track route changes only, not language switches.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, authReady])

  useEffect(() => {
    document.documentElement.lang = lang === 'kg' ? 'ky' : lang
  }, [lang])

  return null
}

export default RouteTracker
