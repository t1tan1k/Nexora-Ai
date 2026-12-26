import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  BrainCircuit,
  CreditCard,
  History,
  LayoutDashboard,
  LogIn,
  LogOut,
  MessageCircle,
  Rocket,
  Settings,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import './Sidebar.scss'

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/chat', icon: MessageCircle, label: 'Chat' },
  { to: '/tools', icon: Sparkles, label: 'Tools' },
  { to: '/history', icon: History, label: 'History', badge: 'chats' },
  { to: '/pricing', icon: CreditCard, label: 'Pricing' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

function Sidebar({ open, onClose }) {
  const { user, chats, logout, showToast } = useApp()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    onClose()
    showToast('You have signed out')
    navigate('/login')
  }

  return (
    <>
      {open && <div className="sidebar-overlay" onClick={onClose} />}

      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <Link to="/" className="logo-link" onClick={onClose}>
            <span className="logo-icon">
              <BrainCircuit />
            </span>
            <h2>
              Nexora <span className="gradient-text">AI</span>
            </h2>
          </Link>
          <button className="icon-btn sidebar-close" onClick={onClose} aria-label="Close menu">
            <X />
          </button>
        </div>

        <p className="nav-label">Menu</p>
        <nav className="sidebar-nav">
          {NAV.map(({ to, icon: Icon, label, badge }) => (
            <NavLink key={to} to={to} className="nav-link" onClick={onClose}>
              <Icon /> {label}
              {badge === 'chats' && chats.length > 0 && <span className="badge">{chats.length}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="upgrade-card">
          <Rocket className="upgrade-icon" />
          <h4>Upgrade to Pro</h4>
          <p>Unlimited chats and all AI tools.</p>
          <Link to="/pricing" className="btn btn-primary btn-sm" onClick={onClose}>
            See plans
          </Link>
        </div>

        <div className="sidebar-bottom">
          <NavLink to="/profile" className="nav-link" onClick={onClose}>
            <UserRound /> Profile
          </NavLink>
          {user ? (
            <button className="nav-link logout-btn" onClick={handleLogout}>
              <LogOut /> Logout
            </button>
          ) : (
            <NavLink to="/login" className="nav-link" onClick={onClose}>
              <LogIn /> Sign in
            </NavLink>
          )}
        </div>
      </aside>
    </>
  )
}

export default Sidebar
