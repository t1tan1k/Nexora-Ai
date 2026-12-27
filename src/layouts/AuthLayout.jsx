import { Suspense } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { ArrowLeft, Bot, Sparkles } from 'lucide-react'
import LogoMark from '../components/Logo/LogoMark'
import Background from '../components/Background/Background'
import LangSwitch from '../components/LangSwitch/LangSwitch'
import { useApp } from '../hooks/useApp'
import PageLoader from '../components/System/PageLoader'
import '../pages/Auth/Auth.scss'

function AuthLayout() {
  const location = useLocation()
  const { t, lang } = useApp()

  return (
    <div className="auth-layout">
      <Background vivid />

      <aside className="auth-visual">
        <Link to="/" className="auth-logo">
          <span className="logo-icon">
            <LogoMark />
          </span>
          <span>
            Nexora <span className="gradient-text">AI</span>
          </span>
        </Link>

        <div className="auth-visual-body" key={lang}>
          <h2>
            {t.auth.visualTitle1}
            <br />
            <span className="gradient-text">{t.auth.visualTitle2}</span>
          </h2>
          <p>{t.auth.visualText}</p>

          <div className="floating-bubbles">
            <div className="fb fb-1">
              <Bot /> {t.auth.bubble1}
            </div>
            <div className="fb fb-2">{t.auth.bubble2}</div>
            <div className="fb fb-3">
              <Sparkles /> {t.auth.bubble3}
            </div>
          </div>
        </div>

        <p className="auth-foot">© {new Date().getFullYear()} Nexora AI</p>
      </aside>

      <main className="auth-main">
        <div className="auth-top">
          <Link to="/" className="auth-back">
            <ArrowLeft /> {t.auth.backHome}
          </Link>
          <LangSwitch />
        </div>
        <div className="auth-card glass ornate page" key={location.pathname}>
          <span className="orn-corners" aria-hidden="true" />
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
    </div>
  )
}

export default AuthLayout
