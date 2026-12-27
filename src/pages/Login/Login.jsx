import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, Mail } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { EMAIL_RE } from '../../utils/helpers'
import CodeStep from '../Auth/CodeStep'
import PasswordField from '../Auth/PasswordField'
import { safeNext } from '../Auth/authUtils'

function Login() {
  const { signIn, verifyEmailCode, resendSignupCode, showToast, t } = useApp()
  const a = t.auth
  const o = t.otp
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const [confirmEmail, setConfirmEmail] = useState('')

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const email = form.email.trim().toLowerCase()

  async function handleSubmit(e) {
    e.preventDefault()
    const next = {}
    if (!EMAIL_RE.test(email)) next.email = true
    if (!form.password) next.password = true
    setErrors(next)
    setServerError('')
    if (Object.keys(next).length) return

    setLoading(true)
    const { error } = await signIn({ email, password: form.password })
    setLoading(false)
    if (error === 'notConfirmed') return setConfirmEmail(email)
    if (error) return setServerError(o.errors[error] ?? o.errors.unknown)
    showToast(a.toastLogin)
    navigate(safeNext(params))
  }

  if (confirmEmail) {
    return (
      <CodeStep
        email={confirmEmail}
        onVerify={async (token) => {
          const res = await verifyEmailCode({ email: confirmEmail, token })
          if (!res.error) {
            showToast(o.verified)
            navigate(safeNext(params))
          }
          return res
        }}
        onResend={() => resendSignupCode(confirmEmail)}
        onBack={() => setConfirmEmail('')}
      />
    )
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

      <PasswordField label={a.password} value={form.password} onChange={set('password')} error={errors.password && t.otp.errors.invalidLogin} />

      <div className="auth-row">
        <Link to="/forgot" state={{ email }} className="link-btn">
          {o.forgot}
        </Link>
      </div>

      {serverError && <p className="form-error">{serverError}</p>}

      <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
        {loading ? (
          <span className="spinner" />
        ) : (
          <>
            {a.loginBtn} <ArrowRight />
          </>
        )}
      </button>

      <p className="auth-switch">
        {a.noAccount} <Link to="/signup">{a.signupLink}</Link>
      </p>
    </form>
  )
}

export default Login
