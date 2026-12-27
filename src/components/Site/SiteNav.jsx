import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { CreditCard, Info, LifeBuoy, Menu, Newspaper, Sparkles, X } from 'lucide-react'
import LangSwitch from '../LangSwitch/LangSwitch'
import { useApp } from '../../hooks/useApp'
import { SiteLogo } from './SiteLogo'
import './Site.scss'

/** Top navigation of the public pages. On the home page `anchors` adds in-page links. */
function SiteNav({ anchors = false }) {
  const { t, user } = useApp()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // While the phone menu is open: Esc closes it and the page behind does not scroll.
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open])

  return (
    <nav className={`home-nav ${scrolled ? 'scrolled' : ''}`}>
      <SiteLogo />

      <div className={`home-nav-overlay ${open ? 'show' : ''}`} onClick={close} aria-hidden="true" />
      <div className={`home-links ${open ? 'open' : ''}`}>
        <p className="drawer-label">{t.nav.menu}</p>
        {anchors && (
          <a href="#features" onClick={close}>
            <Sparkles className="drawer-icon" />
            {t.nav.features}
          </a>
        )}
        <NavLink to="/about" onClick={close}>
          <Info className="drawer-icon" />
          {t.site.about}
        </NavLink>
        <NavLink to="/pricing" onClick={close}>
          <CreditCard className="drawer-icon" />
          {t.nav.pricing}
        </NavLink>
        <NavLink to="/blog" onClick={close}>
          <Newspaper className="drawer-icon" />
          {t.site.blog}
        </NavLink>
        <NavLink to="/help" onClick={close}>
          <LifeBuoy className="drawer-icon" />
          {t.site.help}
        </NavLink>
        <div className="home-links-auth">
          {user ? (
            <Link to="/dashboard" className="btn btn-primary btn-sm" onClick={close}>
              {t.nav.dashboard}
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm" onClick={close}>
                {t.common.logIn}
              </Link>
              <Link to="/signup" className="btn btn-primary btn-sm" onClick={close}>
                {t.common.getStarted}
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="home-nav-tools">
        <LangSwitch />
        <button className="icon-btn home-menu" onClick={() => setOpen((o) => !o)} aria-label={t.header.openMenu} aria-expanded={open}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </nav>
  )
}

export default SiteNav
