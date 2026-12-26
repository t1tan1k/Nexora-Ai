import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Globe } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { LANGS } from '../../i18n'
import './LangSwitch.scss'

/** Language dropdown: 🇰🇬 Кыргызча / 🇷🇺 Русский / 🇬🇧 English. */
function LangSwitch({ align = 'right' }) {
  const { lang, setLang, t } = useApp()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const current = LANGS.find((l) => l.code === lang) ?? LANGS[2]

  useEffect(() => {
    if (!open) return
    function onDown(e) {
      if (!ref.current?.contains(e.target)) setOpen(false)
    }
    function onKey(e) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="lang-switch" ref={ref}>
      <button
        type="button"
        className={`lang-btn ${open ? 'open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-label={t.header.language}
        aria-expanded={open}
        title={t.header.language}
      >
        <Globe className="globe" />
        <span key={current.code} className="lang-code">
          {current.short}
        </span>
        <ChevronDown className="chev" />
      </button>

      {open && (
        <div className={`lang-menu ${align}`} role="menu">
          {LANGS.map((l) => (
            <button
              key={l.code}
              type="button"
              role="menuitemradio"
              aria-checked={l.code === lang}
              className={l.code === lang ? 'active' : ''}
              onClick={() => {
                setLang(l.code)
                setOpen(false)
              }}
            >
              <span className="flag">{l.flag}</span>
              <span className="lang-label">{l.label}</span>
              <span className="lang-short">{l.short}</span>
              {l.code === lang && <Check className="check" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default LangSwitch
