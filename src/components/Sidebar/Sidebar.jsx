import { Link, NavLink, useNavigate } from 'react-router-dom'
import { CreditCard, History, House, LayoutDashboard, LogIn, LogOut, MessageCircle, Rocket, Settings, ShieldCheck, Sparkles, UserRound, X } from 'lucide-react'
import LogoMark from '../Logo/LogoMark'
import { useApp } from '../../hooks/useApp'
import { LANGS } from '../../i18n'
import './Sidebar.scss'

const NAV = [
  { to: '/', icon: House, key: 'home', end: true },
  { to: '/chat', icon: MessageCircle, key: 'chat' },
  { to: '/dashboard', icon: LayoutDashboard, key: 'dashboard' },
  { to: '/tools', icon: Sparkles, key: 'tools' },
  { to: '/history', icon: History, key: 'history', badge: 'chats' },
  { to: '/pricing', icon: CreditCard, key: 'pricing' },
  { to: '/settings', icon: Settings, key: 'settings' },
]

function Sidebar({ open, onClose }) {
  const { user, chats, logout, showToast, t, lang, setLang } = useApp()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    onClose()
    showToast(t.auth.toastLogout)
    navigate('/login')
  }

  return (
    <>
      {open && <div className="sidebar-overlay" onClick={onClose} />}

      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <Link to="/" className="logo-link" onClick={onClose}>
            <span className="logo-icon">
              <LogoMark />
            </span>
            <h2>
              Nexora <span className="gradient-text">AI</span>
            </h2>
          </Link>
          <button className="icon-btn sidebar-close" onClick={onClose} aria-label={t.sidebar.closeMenu}>
            <X />
          </button>
        </div>

        <p className="nav-label">{t.nav.menu}</p>
        <nav className="sidebar-nav">
          {NAV.map(({ to, icon: Icon, key, badge, end }) => (
            <NavLink key={to} to={to} end={end} className="nav-link" onClick={onClose}>
              <Icon /> {t.nav[key]}
              {badge === 'chats' && chats.length > 0 && <span className="badge">{chats.length}</span>}
            </NavLink>
          ))}
          {user?.isAdmin && (
            <NavLink to="/admin" className="nav-link admin-link" onClick={onClose}>
              <ShieldCheck /> {t.admin.nav}
            </NavLink>
          )}
        </nav>

        <div className="upgrade-card">
          <Rocket className="upgrade-icon" />
          <h4>{t.sidebar.upgradeTitle}</h4>
          <p>{t.sidebar.upgradeText}</p>
          <Link to="/pricing" className="btn btn-primary btn-sm" onClick={onClose}>
            {t.sidebar.seePlans}
          </Link>
        </div>

        <div className="sidebar-bottom">
          {/* On small phones the header has no room for the language menu, so it lives here. */}
          <div className="sidebar-langs" role="group" aria-label={t.header.language}>
            {LANGS.map((l) => (
              <button key={l.code} className={l.code === lang ? 'active' : ''} aria-pressed={l.code === lang} onClick={() => setLang(l.code)}>
                {l.short}
              </button>
            ))}
          </div>
          <NavLink to="/profile" className="nav-link" onClick={onClose}>
            <UserRound /> {t.nav.profile}
          </NavLink>
          {user ? (
            <button className="nav-link logout-btn" onClick={handleLogout}>
              <LogOut /> {t.common.logout}
            </button>
          ) : (
            <NavLink to="/login" className="nav-link" onClick={onClose}>
              <LogIn /> {t.common.signIn}
            </NavLink>
          )}
        </div>
      </aside>
    </>
  )
}

export default Sidebar
