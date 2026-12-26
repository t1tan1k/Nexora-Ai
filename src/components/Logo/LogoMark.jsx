import './LogoMark.scss'

/**
 * Nexora AI mark: an "N" drawn as a tiny neural network — four nodes joined by
 * connections — with a spark for the "AI". Uses currentColor, so it sits on the
 * gradient tile (.logo-icon) and follows the theme and accent color.
 */
function LogoMark({ className = '' }) {
  return (
    <svg className={`nexora-mark ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path className="nm-link" d="M6.5 17.5V6.5l11 11V6.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle className="nm-node n1" cx="6.5" cy="17.5" r="2" fill="currentColor" />
      <circle className="nm-node n2" cx="6.5" cy="6.5" r="2" fill="currentColor" />
      <circle className="nm-node n3" cx="17.5" cy="17.5" r="2" fill="currentColor" />
      <circle className="nm-node n4" cx="17.5" cy="6.5" r="2" fill="currentColor" />
      <path className="nm-spark" d="M21 1.2l.55 1.45L23 3.2l-1.45.55L21 5.2l-.55-1.45L19 3.2l1.45-.55z" fill="currentColor" />
    </svg>
  )
}

export default LogoMark
