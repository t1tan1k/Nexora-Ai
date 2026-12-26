import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, Lock, Mail, UserRound } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { EMAIL_RE } from '../../utils/helpers'

const STRENGTH = ['Too weak', 'Weak', 'Okay', 'Good', 'Strong']

function passwordScore(p) {
  let score = 0
  if (p.length >= 6) score++
  if (p.length >= 10) score++
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) score++
  if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) score++
  return score
}

function Signup() {
  const { login, showToast } = useApp()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [agree, setAgree] = useState(false)
  const [errors, setErrors] = useState({})
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const score = passwordScore(form.password)

  function handleSubmit(e) {
    e.preventDefault()
    const next = {}
    if (form.name.trim().length < 2) next.name = 'Enter your name'
    if (!EMAIL_RE.test(form.email)) next.email = 'Enter a valid email'
    if (form.password.length < 6) next.password = 'Password must be at least 6 characters'
    if (!agree) next.agree = 'Please accept the terms'
    setErrors(next)
    if (Object.keys(next).length) return

    setLoading(true)
    setTimeout(() => {
      login({ name: form.name.trim(), email: form.email.trim().toLowerCase() })
      showToast('Account created — welcome! 🎉')
      navigate('/dashboard')
    }, 800)
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <div className="auth-head">
        <h1>Create your account</h1>
        <p>Start using Nexora AI for free</p>
      </div>

      <label className={`field ${errors.name ? 'has-error' : ''}`}>
        <span>Full name</span>
        <div className="field-input">
          <UserRound />
          <input type="text" className="input" placeholder="Your name" value={form.name} onChange={set('name')} autoComplete="name" />
        </div>
        {errors.name && <small className="field-error">{errors.name}</small>}
      </label>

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
            placeholder="At least 6 characters"
            value={form.password}
            onChange={set('password')}
            autoComplete="new-password"
          />
          <button type="button" className="eye-btn" onClick={() => setShowPass((s) => !s)} aria-label="Show password">
            {showPass ? <EyeOff /> : <Eye />}
          </button>
        </div>
        {form.password && (
          <div className={`strength s-${score}`}>
            <div className="strength-bars">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className={i < score ? 'on' : ''} />
              ))}
            </div>
            <small>{STRENGTH[score]}</small>
          </div>
        )}
        {errors.password && <small className="field-error">{errors.password}</small>}
      </label>

      <label className={`check ${errors.agree ? 'has-error' : ''}`}>
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        <span className="check-box" />
        I agree to the Terms and Privacy Policy
      </label>

      <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
        {loading ? <span className="spinner" /> : <>Create account <ArrowRight /></>}
      </button>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </form>
  )
}

export default Signup
