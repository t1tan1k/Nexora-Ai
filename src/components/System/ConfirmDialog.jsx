import { useEffect, useRef } from 'react'
import { AlertTriangle, HelpCircle } from 'lucide-react'
import './ConfirmDialog.scss'

/** In-app replacement for window.confirm. Rendered once by AppProvider; pages call `confirmAction()`. */
function ConfirmDialog({ dialog, onClose, labels }) {
  const okRef = useRef(null)

  useEffect(() => {
    if (!dialog) return
    okRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') onClose(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dialog, onClose])

  if (!dialog) return null
  const Icon = dialog.danger ? AlertTriangle : HelpCircle

  return (
    <div className="confirm-layer" onClick={() => onClose(false)}>
      <div
        className={`confirm-box ${dialog.danger ? 'danger' : ''}`}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="confirm-icon">
          <Icon />
        </span>
        <p id="confirm-title">{dialog.message}</p>
        <div className="confirm-actions">
          <button className="btn btn-ghost" onClick={() => onClose(false)}>
            {labels.cancel}
          </button>
          <button ref={okRef} className={`btn ${dialog.danger ? 'btn-danger' : 'btn-primary'}`} onClick={() => onClose(true)}>
            {dialog.confirmLabel || labels.confirm}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmDialog
