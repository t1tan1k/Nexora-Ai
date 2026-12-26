import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { EMAIL_RE } from '../../utils/helpers'

function Login() {
  const { login, showToast, t } = useApp()
  const a = t.auth
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  function handleSubmit(e) {
    e.preventDefault()
    const next = {}
    if (!EMAIL_RE.test(form.email)) next.email = true
    if (form.password.length < 6) next.password = true
    setErrors(next)
    if (Object.keys(next).length) return

    setLoading(true)
    setTimeout(() => {
      login({ email: form.email.trim().toLowerCase() })
      showToast(a.toastLogin)
      navigate('/dashboard')
    }, 700)
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <div className="auth-head">
        <h1>{a.welcomeBack}</h1>
        <p>{a.loginSub}</p>
      </div>

      <label className={`field ${errors.email ? 'has-error' : ''}`}>
        <span>{a.email}</span>
        <div className="field-input">
          <Mail />
          <input type="email" className="input" placeholder="you@example.com" value={form.email} onChange={set('email')} autoComplete="email" />
        </div>
        {errors.email && <small className="field-error">{a.errors.email}</small>}
      </label>

      <label className={`field ${errors.password ? 'has-error' : ''}`}>
        <span>{a.password}</span>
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
          <button type="button" className="eye-btn" onClick={() => setShowPass((s) => !s)} aria-label={a.showPassword}>
            {showPass ? <EyeOff /> : <Eye />}
          </button>
        </div>
        {errors.password && <small className="field-error">{a.errors.password}</small>}
      </label>

      <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
        {loading ? (
          <span className="spinner" />
        ) : (
          <>
            {a.loginBtn} <ArrowRight />
          </>
        )}
      </button>

      <p className="auth-note">{a.demoNote}</p>

      <p className="auth-switch">
        {a.noAccount} <Link to="/signup">{a.signupLink}</Link>
      </p>
    </form>
  )
}

export default Login
