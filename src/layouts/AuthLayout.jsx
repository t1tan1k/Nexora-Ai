import { Link, Outlet, useLocation } from 'react-router-dom'
import { Bot, BrainCircuit, Sparkles } from 'lucide-react'
import Background from '../components/Background/Background'
import '../pages/Auth/Auth.scss'

function AuthLayout() {
  const location = useLocation()

  return (
    <div className="auth-layout">
      <Background />

      <aside className="auth-visual">
        <Link to="/" className="auth-logo">
          <span className="logo-icon">
            <BrainCircuit />
          </span>
          <span>
            Nexora <span className="gradient-text">AI</span>
          </span>
        </Link>

        <div className="auth-visual-body">
          <h2>
            Think faster.
            <br />
            <span className="gradient-text">Create smarter.</span>
          </h2>
          <p>Your personal AI workspace for code, writing, translation and learning.</p>

          <div className="floating-bubbles">
            <div className="fb fb-1">
              <Bot /> How can I help you today?
            </div>
            <div className="fb fb-2">Explain React hooks 🧠</div>
            <div className="fb fb-3">
              <Sparkles /> Here are 5 fresh ideas…
            </div>
          </div>
        </div>

        <p className="auth-foot">© {new Date().getFullYear()} Nexora AI</p>
      </aside>

      <main className="auth-main">
        <div className="auth-card glass page" key={location.pathname}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default AuthLayout
