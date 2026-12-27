import { useEffect, useRef, useState } from 'react'
import { ArrowRight, MailCheck } from 'lucide-react'
import { useApp } from '../../hooks/useApp'

const RESEND_SECONDS = 60

/**
 * "Enter the code from your email" step, shared by sign-up, sign-in (unconfirmed email) and password reset.
 * `onVerify(code)` returns { error }; `onResend()` returns { error }.
 */
function CodeStep({ email, sub, onVerify, onResend, onBack, children, submitLabel }) {
  const { t } = useApp()
  const o = t.otp
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [wait, setWait] = useState(RESEND_SECONDS)
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    if (wait <= 0) return
    const timer = setTimeout(() => setWait((w) => w - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait])

  async function submit(e) {
    e.preventDefault()
    if (!/^\d{6,8}$/.test(code)) return setError(o.errors.codeFormat)
    setLoading(true)
    setError('')
    const res = await onVerify(code)
    setLoading(false)
    if (res?.error) setError(o.errors[res.error] ?? o.errors.unknown)
  }

  async function resend() {
    setWait(RESEND_SECONDS)
    const res = await onResend()
    setError(res?.error ? (o.errors[res.error] ?? o.errors.unknown) : '')
  }

  return (
    <form className="auth-form" onSubmit={submit} noValidate>
      <div className="auth-head">
        <span className="auth-badge">
          <MailCheck />
        </span>
        <h1>{o.codeTitle}</h1>
        <p>{sub ?? o.codeSub(email)}</p>
      </div>

      <label className={`field ${error ? 'has-error' : ''}`}>
        <span>{o.codeLabel}</span>
        <input
          ref={inputRef}
          className="input code-input"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={8}
          placeholder="••••••"
          value={code}
          onChange={(e) => {
            setCode(e.target.value.replace(/\D/g, '').slice(0, 8))
            setError('')
          }}
        />
        {error && <small className="field-error">{error}</small>}
      </label>

      {children}

      <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
        {loading ? (
          <span className="spinner" />
        ) : (
          <>
            {submitLabel ?? o.verify} <ArrowRight />
          </>
        )}
      </button>

      <div className="code-actions">
        <button type="button" className="link-btn" onClick={resend} disabled={wait > 0}>
          {wait > 0 ? o.resendIn(wait) : o.resend}
        </button>
        {onBack && (
          <button type="button" className="link-btn" onClick={onBack}>
            {o.changeEmail}
          </button>
        )}
      </div>
      <p className="auth-note">
        {o.linkHint} {o.spamHint}
      </p>
    </form>
  )
}

export default CodeStep
