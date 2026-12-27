import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Background from '../components/Background/Background'
import SiteNav from '../components/Site/SiteNav'
import SiteFooter from '../components/Site/SiteFooter'
import ErrorBoundary from '../components/System/ErrorBoundary'
import PageLoader from '../components/System/PageLoader'

/** About, Help, Contact and Blog: the home page's nav and footer around the page. */
function PublicLayout() {
  const { pathname } = useLocation()
  return (
    <div className="site-page">
      <Background vivid />
      <SiteNav />
      <main className="site-main page" key={pathname}>
        <ErrorBoundary>
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <SiteFooter />
    </div>
  )
}

export default PublicLayout
