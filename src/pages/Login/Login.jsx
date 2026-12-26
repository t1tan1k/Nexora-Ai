import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { EMAIL_RE } from '../../utils/helpers'

function Login() {
  const { login, showToast } = useApp()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  function handleSubmit(e) {
    e.preventDefault()
    const next = {}
    if (!EMAIL_RE.test(form.email)) next.email = 'Enter a valid email'
    if (form.password.length < 6) next.password = 'Password must be at least 6 characters'
    setErrors(next)
    if (Object.keys(next).length) return

    setLoading(true)
    setTimeout(() => {
      login({ email: form.email.trim().toLowerCase() })
      showToast('Welcome back! 👋')
      navigate('/dashboard')
    }, 700)
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <div className="auth-head">
        <h1>Welcome back</h1>
        <p>Log in to continue to Nexora AI</p>
      </div>

      <label className={`field ${errors.email ? 'has-error' : ''}`}>
        <span>Email</span>
        <div className="field-input">
          <Mail />
          <input type="email" className="input" placeholder="you@example.com" value={form.email} onChange={set('email')} autoComplete="email" />
        </div>
        {errors.email && <small className="field-error">{errors.email}</small>}
      </label>

      <label className={`field ${errors.password ? 'has-error' : ''}`}>
        <span>Password</span>
        <div className="field-input">
          <Lock />
          <input
            type={showPass ? 'text' : 'password'}
            className="input"
            placeholder="••••••••"
            value={form.password}
            onChange={set('password')}
            autoComplete="current-password"
          />
          <button type="button" className="eye-btn" onClick={() => setShowPass((s) => !s)} aria-label="Show password">
            {showPass ? <EyeOff /> : <Eye />}
          </button>
        </div>
        {errors.password && <small className="field-error">{errors.password}</small>}
      </label>

      <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
        {loading ? <span className="spinner" /> : <>Log in <ArrowRight /></>}
      </button>

      <p className="auth-note">Demo mode: any email and a 6+ character password will work.</p>

      <p className="auth-switch">
        Don’t have an account? <Link to="/signup">Sign up</Link>
      </p>
    </form>
  )
}

export default Login
