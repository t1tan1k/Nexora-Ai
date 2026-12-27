import { Navigate, useLocation } from 'react-router-dom'
import { useApp } from '../../hooks/useApp'
import PageLoader from './PageLoader'

/** Sends signed-out visitors to the sign-in page and brings them back afterwards. */
function RequireAuth({ children }) {
  const { user, authReady } = useApp()
  const location = useLocation()
  if (!authReady) return <PageLoader />
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />
  return children
}

export default RequireAuth
