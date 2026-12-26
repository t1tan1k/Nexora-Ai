import { Link } from 'react-router-dom'
import { ArrowLeft, LayoutDashboard } from 'lucide-react'
import Background from '../../components/Background/Background'
import './NotFound.scss'

function NotFound() {
  return (
    <div className="not-found">
      <Background />
      <div className="nf-content page">
        <h1 className="nf-code" data-text="404">
          404
        </h1>
        <h2>This page got lost in the neural network</h2>
        <p>The page you are looking for doesn’t exist or was moved.</p>
        <div className="nf-actions">
          <Link to="/" className="btn btn-primary">
            <ArrowLeft /> Back home
          </Link>
          <Link to="/dashboard" className="btn btn-ghost">
            <LayoutDashboard /> Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}

export default NotFound
