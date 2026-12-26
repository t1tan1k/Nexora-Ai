import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, Menu, Moon, Sparkles, Sun, Zap } from 'lucide-react'
import LangSwitch from '../LangSwitch/LangSwitch'
import SearchBox from './SearchBox'
import { useApp } from '../../hooks/useApp'
import { initials } from '../../utils/helpers'
import './Header.scss'

const NOTIF_ICONS = [Sparkles, Zap]

function Header({ onMenu }) {
  const { user, theme, toggleTheme, settings, t } = useApp()
  const [notifOpen, setNotifOpen] = useState(false)
  const notifRef = useRef(null)

  useEffect(() => {
    if (!notifOpen) return
    function onClick(e) {
      if (!notifRef.current?.contains(e.target)) setNotifOpen(false)
    }
    document.addEventListener('pointerdown', onClick)
    return () => document.removeEventListener('pointerdown', onClick)
  }, [notifOpen])

  return (
    <header className="header">
      <div className="header-left">
        <button className="icon-btn menu-btn" onClick={onMenu} aria-label={t.header.openMenu}>
          <Menu />
        </button>
        <SearchBox />
      </div>

      <div className="header-right">
        <LangSwitch />

        <button className={`theme-toggle ${theme}`} onClick={toggleTheme} aria-label={t.header.toggleTheme} title={t.header.toggleTheme}>
          <Sun className="sun" />
          <Moon className="moon" />
        </button>

        <div className="notif" ref={notifRef}>
          <button className="icon-btn bell" onClick={() => setNotifOpen((o) => !o)} aria-label={t.header.notifications}>
            <Bell />
            {settings.notifications && <span className="dot" />}
          </button>
          {notifOpen && (
            <div className="notif-menu glass">
              <h4>{t.header.notifications}</h4>
              {t.header.notifs.map(({ title, text }, i) => {
                const Icon = NOTIF_ICONS[i]
                return (
                  <div className="notif-item" key={i}>
                    <span className="notif-icon">
                      <Icon />
                    </span>
                    <div>
                      <p>{title}</p>
                      <small>{text}</small>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {user ? (
          <Link to="/profile" className="user-chip">
            <span className="avatar">{initials(user.name)}</span>
            <span className="user-name">{user.name}</span>
          </Link>
        ) : (
          <Link to="/login" className="btn btn-primary btn-sm">
            {t.common.signIn}
          </Link>
        )}
      </div>
    </header>
  )
}

export default Header
