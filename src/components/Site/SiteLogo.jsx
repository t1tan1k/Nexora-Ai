import { Link } from 'react-router-dom'
import LogoMark from '../Logo/LogoMark'

export function SiteLogo() {
  return (
    <Link to="/" className="home-logo">
      <span className="logo-icon">
        <LogoMark />
      </span>
      Nexora <span className="gradient-text">AI</span>
    </Link>
  )
}
