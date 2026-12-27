import './LogoMark.scss'

/**
 * Nexora AI mark: one continuous, rounded "N" stroke with an AI spark at its top right.
 * Uses currentColor, so it follows the theme and the accent color.
 * Add the `thinking` class while the AI is writing: the spark turns and the stroke breathes.
 */
function LogoMark({ className = '' }) {
  return (
    <svg className={`nexora-mark ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        className="nm-n"
        d="M5.5 19V6.2c0-.9 1.1-1.3 1.7-.6l9.6 12.8c.6.7 1.7.3 1.7-.6V9.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path className="nm-spark" d="M18.5 1.6l.75 2.15 2.15.75-2.15.75-.75 2.15-.75-2.15-2.15-.75 2.15-.75z" fill="currentColor" />
    </svg>
  )
}

export default LogoMark
