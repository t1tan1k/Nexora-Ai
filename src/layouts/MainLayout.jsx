import { Suspense, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../components/Sidebar/Sidebar'
import Header from '../components/Header/Header'
import Background from '../components/Background/Background'
import ErrorBoundary from '../components/System/ErrorBoundary'
import PageLoader from '../components/System/PageLoader'
import SiteTabbar from '../components/Site/SiteTabbar'

function MainLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  // The chat fills the whole screen; its own burger menu holds the chats and the site links.
  const fullScreen = location.pathname === '/chat'
  // Pricing is reached from the public pages' tab bar, so on phones it keeps that bar.
  const withTabbar = location.pathname === '/pricing'

  return (
    <div className={`main-layout ${fullScreen ? 'full-screen' : ''} ${withTabbar ? 'with-tabbar' : ''}`}>
      <Background />
      {!fullScreen && <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />}

      <div className="main-content">
        {!fullScreen && <Header onMenu={() => setMenuOpen(true)} />}

        <main className="app-main">
          <div className="page" key={location.key}>
            <ErrorBoundary>
              <Suspense fallback={<PageLoader />}>
                <Outlet />
              </Suspense>
            </ErrorBoundary>
          </div>
        </main>
      </div>
      {withTabbar && <SiteTabbar />}
    </div>
  )
}

export default MainLayout
