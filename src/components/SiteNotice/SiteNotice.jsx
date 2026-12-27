import { useEffect, useState } from 'react'
import { Info, Megaphone, TriangleAlert, X } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useApp } from '../../hooks/useApp'
import './SiteNotice.scss'

const ICONS = { info: Info, success: Megaphone, warning: TriangleAlert }
const DISMISSED = 'nexora:notice-closed'

/** The notice an admin sets in the admin panel, at the bottom of every page. Closing hides it until the text changes. */
function SiteNotice() {
  const { t } = useApp()
  const [notice, setNotice] = useState(null)
  const [closed, setClosed] = useState(() => localStorage.getItem(DISMISSED))

  useEffect(() => {
    let alive = true
    supabase
      .from('site_notice')
      .select('text,tone,active,updated_at')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data }) => alive && data?.active && data.text.trim() && setNotice(data))
    return () => {
      alive = false
    }
  }, [])

  if (!notice || closed === notice.updated_at) return null
  const Icon = ICONS[notice.tone] ?? Info

  return (
    <div className={`site-notice tone-${notice.tone}`} role="status">
      <Icon />
      <p>{notice.text}</p>
      <button
        className="close"
        aria-label={t.common.close}
        onClick={() => {
          localStorage.setItem(DISMISSED, notice.updated_at)
          setClosed(notice.updated_at)
        }}
      >
        <X />
      </button>
    </div>
  )
}

export default SiteNotice
