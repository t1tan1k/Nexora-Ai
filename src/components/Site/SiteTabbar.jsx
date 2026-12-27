import { NavLink } from 'react-router-dom'
import { CreditCard, House, Info, LifeBuoy, Newspaper } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import './Site.scss'

/** Bottom tab bar of the public pages on phones (hidden on computers). Also shown on the Pricing page. */
function SiteTabbar() {
  const { t } = useApp()
  const tabs = [
    { to: '/', icon: House, label: t.nav.homeShort, end: true },
    { to: '/about', icon: Info, label: t.site.about },
    { to: '/pricing', icon: CreditCard, label: t.nav.pricing },
    { to: '/blog', icon: Newspaper, label: t.site.blog },
    { to: '/help', icon: LifeBuoy, label: t.site.help },
  ]

  return (
    <nav className="site-tabbar" aria-label={t.nav.menu}>
      {tabs.map(({ to, icon: Icon, label, end }) => (
        <NavLink key={to} to={to} end={end}>
          <Icon />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export default SiteTabbar
