import './LogoMark.scss'

/**
 * Nexora AI mark: a түндүк (the crown of a yurt) — a ring with crossed laths —
 * and four nodes on the ring for the "AI", plus a spark. Uses currentColor,
 * so it sits on the felt tile (.logo-icon) and follows the theme and accent color.
 */
function LogoMark({ className = '' }) {
  return (
    <svg className={`nexora-mark ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="nm-ring" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.6" />
      <path
        className="nm-link"
        d="M8.8 4.7Q8 12 8.8 19.3M12 4v16M15.2 4.7Q16 12 15.2 19.3M4.7 8.8Q12 8 19.3 8.8M4 12h16M4.7 15.2Q12 16 19.3 15.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle className="nm-node n1" cx="12" cy="2" r="1.7" fill="currentColor" />
      <circle className="nm-node n2" cx="22" cy="12" r="1.7" fill="currentColor" />
      <circle className="nm-node n3" cx="12" cy="22" r="1.7" fill="currentColor" />
      <circle className="nm-node n4" cx="2" cy="12" r="1.7" fill="currentColor" />
      <path className="nm-spark" d="M21.5 0.6l.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5z" fill="currentColor" />
    </svg>
  )
}

export default LogoMark
