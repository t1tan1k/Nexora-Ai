import { useApp } from '../../hooks/useApp'
import { passwordScore } from './authUtils'

function StrengthMeter({ password }) {
  const { t } = useApp()
  if (!password) return null
  const score = passwordScore(password)
  return (
    <div className={`strength s-${score}`}>
      <div className="strength-bars">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={i < score ? 'on' : ''} />
        ))}
      </div>
      <small>{t.auth.strength[score]}</small>
    </div>
  )
}

export default StrengthMeter
