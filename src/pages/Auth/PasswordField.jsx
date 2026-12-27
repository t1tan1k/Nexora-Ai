import { useState } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'
import { useApp } from '../../hooks/useApp'

/** Password input with a show/hide button. */
function PasswordField({ label, value, onChange, error, autoComplete = 'current-password', placeholder = '••••••••', children }) {
  const { t } = useApp()
  const [show, setShow] = useState(false)
  return (
    <label className={`field ${error ? 'has-error' : ''}`}>
      <span>{label}</span>
      <div className="field-input">
        <Lock />
        <input type={show ? 'text' : 'password'} className="input" placeholder={placeholder} value={value} onChange={onChange} autoComplete={autoComplete} />
        <button type="button" className="eye-btn" onClick={() => setShow((s) => !s)} aria-label={t.auth.showPassword}>
          {show ? <EyeOff /> : <Eye />}
        </button>
      </div>
      {children}
      {error && <small className="field-error">{error}</small>}
    </label>
  )
}

export default PasswordField
