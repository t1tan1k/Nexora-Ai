import { Link } from 'react-router-dom'
import { ArrowLeft, LayoutDashboard } from 'lucide-react'
import Background from '../../components/Background/Background'
import { useApp } from '../../hooks/useApp'
import './NotFound.scss'

function NotFound() {
  const { t } = useApp()
  const n = t.notFound
  return (
    <div className="not-found">
      <Background vivid />
      <div className="nf-content page">
        <h1 className="nf-code" data-text="404">
          404
        </h1>
        <h2>{n.title}</h2>
        <p>{n.text}</p>
        <div className="nf-actions">
          <Link to="/" className="btn btn-primary">
            <ArrowLeft /> {n.home}
          </Link>
          <Link to="/dashboard" className="btn btn-ghost">
            <LayoutDashboard /> {n.dashboard}
          </Link>
        </div>
      </div>
    </div>
  )
}

export default NotFound
