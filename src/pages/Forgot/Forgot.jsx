import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, KeyRound, Mail } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { EMAIL_RE } from '../../utils/helpers'
import CodeStep from '../Auth/CodeStep'
import PasswordField from '../Auth/PasswordField'
import StrengthMeter from '../Auth/StrengthMeter'

/** New password form; the user is signed in by the reset code or link at this point. */
function NewPassword() {
  const { changePassword, showToast, t } = useApp()
  const o = t.otp
  const navigate = useNavigate()
  const [pass, setPass] = useState('')
  const [again, setAgain] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    if (pass.length < 8) return setError(t.auth.errors.password)
    if (pass !== again) return setError(o.errors.mismatch)
    setLoading(true)
    const res = await changePassword(pass)
    setLoading(false)
    if (res.error) return setError(o.errors[res.error] ?? o.errors.unknown)
    showToast(o.passwordSaved)
    navigate('/dashboard')
  }

  return (
    <form className="auth-form" onSubmit={submit} noValidate>
      <div className="auth-head">
        <span className="auth-badge">
          <KeyRound />
        </span>
        <h1>{o.newTitle}</h1>
        <p>{o.newSub}</p>
      </div>
      <PasswordField label={o.newPassword} value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="new-password">
        <StrengthMeter password={pass} />
      </PasswordField>
      <PasswordField label={o.confirmPassword} value={again} onChange={(e) => setAgain(e.target.value)} autoComplete="new-password" />
      {error && <p className="form-error">{error}</p>}
      <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
        {loading ? <span className="spinner" /> : o.savePassword}
      </button>
    </form>
  )
}

/** /forgot: email -> code -> new password. /reset: landing page of the reset link (already signed in). */
function Forgot() {
  const { requestPasswordReset, verifyResetCode, user, authReady, t } = useApp()
  const o = t.otp
  const location = useLocation()
  const [email, setEmail] = useState(location.state?.email ?? '')
  const [step, setStep] = useState('email')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (location.pathname === '/reset') {
    if (!authReady)
      return (
        <div className="auth-form auth-loading">
          <span className="spinner" />
        </div>
      )
    if (user) return <NewPassword />
  }
  if (step === 'new') return <NewPassword />

  const clean = email.trim().toLowerCase()

  async function send(e) {
    e?.preventDefault()
    if (!EMAIL_RE.test(clean)) return setError(t.auth.errors.email)
    setLoading(true)
    setError('')
    const res = await requestPasswordReset(clean)
    setLoading(false)
    if (res.error) return setError(o.errors[res.error] ?? o.errors.unknown)
    setStep('code')
  }

  if (step === 'code') {
    return (
      <CodeStep
        email={clean}
        sub={o.resetCodeSub(clean)}
        onVerify={async (token) => {
          const res = await verifyResetCode({ email: clean, token })
          if (!res.error) setStep('new')
          return res
        }}
        onResend={() => requestPasswordReset(clean)}
        onBack={() => setStep('email')}
      />
    )
  }

  return (
    <form className="auth-form" onSubmit={send} noValidate>
      <div className="auth-head">
        <span className="auth-badge">
          <KeyRound />
        </span>
        <h1>{o.forgotTitle}</h1>
        <p>{o.forgotSub}</p>
      </div>
      <label className={`field ${error ? 'has-error' : ''}`}>
        <span>{t.auth.email}</span>
        <div className="field-input">
          <Mail />
          <input type="email" className="input" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </div>
        {error && <small className="field-error">{error}</small>}
      </label>
      <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
        {loading ? (
          <span className="spinner" />
        ) : (
          <>
            {o.sendCode} <ArrowRight />
          </>
        )}
      </button>
      <p className="auth-switch">
        <Link to="/login">{o.backToLogin}</Link>
      </p>
    </form>
  )
}

export default Forgot
