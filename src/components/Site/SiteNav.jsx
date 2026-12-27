import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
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

  return (
    <nav className={`home-nav ${scrolled ? 'scrolled' : ''}`}>
      <SiteLogo />

      <div className={`home-links ${open ? 'open' : ''}`}>
        {anchors && (
          <a href="#features" onClick={close}>
            {t.nav.features}
          </a>
        )}
        <NavLink to="/about" onClick={close}>
          {t.site.about}
        </NavLink>
        <NavLink to="/pricing" onClick={close}>
          {t.nav.pricing}
        </NavLink>
        <NavLink to="/blog" onClick={close}>
          {t.site.blog}
        </NavLink>
        <NavLink to="/help" onClick={close}>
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
