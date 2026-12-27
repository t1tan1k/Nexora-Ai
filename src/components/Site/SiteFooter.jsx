import { Link } from 'react-router-dom'
import { useApp } from '../../hooks/useApp'
import { SiteLogo } from './SiteLogo'

function SiteFooter() {
  const { t } = useApp()
  return (
    <footer className="home-footer">
      <div className="footer-brand">
        <SiteLogo />
        <p>{t.site.footerText}</p>
        <p>
          © {new Date().getFullYear()} Nexora AI. {t.home.rights}
        </p>
      </div>
      <div className="footer-cols">
        <div>
          <h4>{t.site.product}</h4>
          <div className="footer-links">
            <Link to="/chat">{t.nav.chat}</Link>
            <Link to="/tools">{t.nav.tools}</Link>
            <Link to="/pricing">{t.nav.pricing}</Link>
          </div>
        </div>
        <div>
          <h4>{t.site.company}</h4>
          <div className="footer-links">
            <Link to="/about">{t.site.about}</Link>
            <Link to="/blog">{t.site.blog}</Link>
            <Link to="/help">{t.site.help}</Link>
            <Link to="/contact">{t.site.contact}</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default SiteFooter
