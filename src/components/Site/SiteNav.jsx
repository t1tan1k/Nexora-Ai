import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import SiteTabbar from './SiteTabbar'
import LangSwitch from '../LangSwitch/LangSwitch'
import { useApp } from '../../hooks/useApp'
import { SiteLogo } from './SiteLogo'
import './Site.scss'

/**
 * Navigation of the public pages. On computers: links in the top bar.
 * On phones: the top bar keeps the logo, language and sign-in, and the links move to a tab bar at the bottom.
 * On the home page `anchors` adds the in-page "Features" link (top bar only).
 */
function SiteNav({ anchors = false }) {
  const { t, user } = useApp()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <nav className={`home-nav ${scrolled ? 'scrolled' : ''}`}>
        <SiteLogo />

        <div className="home-links">
          {anchors && <a href="#features">{t.nav.features}</a>}
          <NavLink to="/about">{t.site.about}</NavLink>
          <NavLink to="/blog">{t.site.blog}</NavLink>
          <NavLink to="/help">{t.site.help}</NavLink>
          <div className="home-links-auth">
            {/* Chat sits right next to the Dashboard / sign-in buttons: it is what people open most. */}
            <Link to="/chat" className="btn btn-ghost btn-sm nav-chat-btn">
              <MessageCircle /> {t.nav.chat}
            </Link>
            {user ? (
              <Link to="/dashboard" className="btn btn-primary btn-sm">
                {t.nav.dashboard}
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">
                  {t.common.logIn}
                </Link>
                <Link to="/signup" className="btn btn-primary btn-sm">
                  {t.common.getStarted}
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="home-nav-tools">
          <LangSwitch />
          <Link to={user ? '/dashboard' : '/login'} className="btn btn-primary btn-sm home-nav-cta">
            {user ? t.nav.dashboard : t.common.logIn}
          </Link>
        </div>
      </nav>

      <SiteTabbar />
    </>
  )
}

export default SiteNav
