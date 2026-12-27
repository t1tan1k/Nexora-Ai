import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Mail, UserRound } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { EMAIL_RE } from '../../utils/helpers'
import CodeStep from '../Auth/CodeStep'
import PasswordField from '../Auth/PasswordField'
import StrengthMeter from '../Auth/StrengthMeter'

function Signup() {
  const { signUp, verifyEmailCode, resendSignupCode, showToast, t } = useApp()
  const a = t.auth
  const o = t.otp
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [agree, setAgree] = useState(false)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const [codeFor, setCodeFor] = useState('')

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const email = form.email.trim().toLowerCase()

  async function handleSubmit(e) {
    e.preventDefault()
    const next = {}
    if (form.name.trim().length < 2) next.name = true
    if (!EMAIL_RE.test(email)) next.email = true
    if (form.password.length < 8) next.password = true
    if (!agree) next.agree = true
    setErrors(next)
    setServerError('')
    if (Object.keys(next).length) return

    setLoading(true)
    const res = await signUp({ name: form.name.trim(), email, password: form.password })
    setLoading(false)
    if (res.error) return setServerError(o.errors[res.error] ?? o.errors.unknown)
    if (res.needsCode) return setCodeFor(email)
    showToast(a.toastSignup)
    navigate('/dashboard')
  }

  if (codeFor) {
    return (
      <CodeStep
        email={codeFor}
        onVerify={async (token) => {
          const res = await verifyEmailCode({ email: codeFor, token })
          if (!res.error) {
            showToast(o.verified)
            navigate('/dashboard')
          }
          return res
        }}
        onResend={() => resendSignupCode(codeFor)}
        onBack={() => setCodeFor('')}
      />
    )
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <div className="auth-head">
        <h1>{a.createTitle}</h1>
        <p>{a.createSub}</p>
      </div>

      <label className={`field ${errors.name ? 'has-error' : ''}`}>
        <span>{a.fullName}</span>
        <div className="field-input">
          <UserRound />
          <input type="text" className="input" placeholder={a.namePh} value={form.name} onChange={set('name')} autoComplete="name" />
        </div>
        {errors.name && <small className="field-error">{a.errors.name}</small>}
      </label>

      <label className={`field ${errors.email ? 'has-error' : ''}`}>
        <span>{a.email}</span>
        <div className="field-input">
          <Mail />
          <input type="email" className="input" placeholder="you@example.com" value={form.email} onChange={set('email')} autoComplete="email" />
        </div>
        {errors.email && <small className="field-error">{a.errors.email}</small>}
      </label>

      <PasswordField
        label={a.password}
        value={form.password}
        onChange={set('password')}
        autoComplete="new-password"
        placeholder={a.newPassPh}
        error={errors.password && a.errors.password}
      >
        <StrengthMeter password={form.password} />
      </PasswordField>

      <label className={`check ${errors.agree ? 'has-error' : ''}`}>
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        <span className="check-box" />
        {a.agree}
      </label>

      {serverError && <p className="form-error">{serverError}</p>}

      <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
        {loading ? (
          <span className="spinner" />
        ) : (
          <>
            {a.createBtn} <ArrowRight />
          </>
        )}
      </button>

      <p className="auth-switch">
        {a.haveAccount} <Link to="/login">{a.loginLink}</Link>
      </p>
    </form>
  )
}

export default Signup
