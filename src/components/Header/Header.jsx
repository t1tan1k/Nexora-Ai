import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, Menu, Moon, Search, Sparkles, Sun, Zap } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { initials } from '../../utils/helpers'
import './Header.scss'

const NOTIFICATIONS = [
  { icon: Sparkles, title: 'Welcome to Nexora AI', text: 'Start a chat or pick a ready-made tool.' },
  { icon: Zap, title: 'New: 12 AI tools', text: 'Writing, code, learning and more.' },
]

function Header({ onMenu }) {
  const { user, theme, toggleTheme, settings } = useApp()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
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

  function handleSearch(e) {
    e.preventDefault()
    const q = query.trim()
    if (!q) return
    navigate('/tools', { state: { q } })
    setQuery('')
  }

  return (
    <header className="header">
      <div className="header-left">
        <button className="icon-btn menu-btn" onClick={onMenu} aria-label="Open menu">
          <Menu />
        </button>
        <form className="header-search" onSubmit={handleSearch}>
          <Search />
          <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tools..." />
          <kbd>↵</kbd>
        </form>
      </div>

      <div className="header-right">
        <button className={`theme-toggle ${theme}`} onClick={toggleTheme} aria-label="Toggle theme" title="Toggle theme">
          <Sun className="sun" />
          <Moon className="moon" />
        </button>

        <div className="notif" ref={notifRef}>
          <button className="icon-btn bell" onClick={() => setNotifOpen((o) => !o)} aria-label="Notifications">
            <Bell />
            {settings.notifications && <span className="dot" />}
          </button>
          {notifOpen && (
            <div className="notif-menu glass">
              <h4>Notifications</h4>
              {NOTIFICATIONS.map(({ icon: Icon, title, text }) => (
                <div className="notif-item" key={title}>
                  <span className="notif-icon">
                    <Icon />
                  </span>
                  <div>
                    <p>{title}</p>
                    <small>{text}</small>
                  </div>
                </div>
              ))}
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
            Sign in
          </Link>
        )}
      </div>
    </header>
  )
}

export default Header
