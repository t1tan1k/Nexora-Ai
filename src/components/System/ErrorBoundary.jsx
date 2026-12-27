import { Component } from 'react'
import { AlertTriangle } from 'lucide-react'
import { DICTS, detectLang } from '../../i18n'

/** Catches render errors so one broken page shows a friendly screen instead of a blank site. */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('[nexora] page crashed', error, info?.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    let lang
    try {
      lang = JSON.parse(localStorage.getItem('nexora:lang')) || detectLang()
    } catch {
      lang = detectLang()
    }
    const s = (DICTS[lang] ?? DICTS.en).system
    // A new deploy can remove the old code chunks: a reload loads the new ones.
    const chunk = /dynamically imported module|Loading chunk|Failed to fetch/i.test(String(this.state.error?.message))
    return (
      <div className="crash-screen">
        <div className="empty-state glass">
          <AlertTriangle />
          <h3>{s.crashTitle}</h3>
          <p>{chunk ? s.offline : s.crashText}</p>
          <div className="crash-actions">
            <button className="btn btn-primary" onClick={() => location.reload()}>
              {s.reload}
            </button>
            <a className="btn btn-ghost" href="/">
              {s.home}
            </a>
          </div>
        </div>
      </div>
    )
  }
}

export default ErrorBoundary
