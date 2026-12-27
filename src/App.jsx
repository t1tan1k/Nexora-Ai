import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppProvider } from './context/AppProvider'
import ErrorBoundary from './components/System/ErrorBoundary'
import PageLoader from './components/System/PageLoader'
import RequireAuth from './components/System/RequireAuth'
import RouteTracker from './components/System/RouteTracker'
import SiteNotice from './components/SiteNotice/SiteNotice'
import MainLayout from './layouts/MainLayout'
import AuthLayout from './layouts/AuthLayout'
import PublicLayout from './layouts/PublicLayout'
import Home from './pages/Home/Home'

// Every other page loads on demand, so the first visit downloads less.
const Login = lazy(() => import('./pages/Login/Login'))
const Signup = lazy(() => import('./pages/Signup/Signup'))
const Forgot = lazy(() => import('./pages/Forgot/Forgot'))
const Dashboard = lazy(() => import('./pages/Dashboard/Dashboard'))
const Chat = lazy(() => import('./pages/Chat/Chat'))
const Tools = lazy(() => import('./pages/Tools/Tools'))
const History = lazy(() => import('./pages/History/History'))
const Pricing = lazy(() => import('./pages/Pricing/Pricing'))
const Settings = lazy(() => import('./pages/Settings/Settings'))
const Profile = lazy(() => import('./pages/Profile/Profile'))
const Checkout = lazy(() => import('./pages/Checkout/Checkout'))
const Admin = lazy(() => import('./pages/Admin/Admin'))
const About = lazy(() => import('./pages/About/About'))
const Help = lazy(() => import('./pages/Help/Help'))
const Contact = lazy(() => import('./pages/Contact/Contact'))
const Blog = lazy(() => import('./pages/Blog/Blog'))
const NotFound = lazy(() => import('./pages/NotFound/NotFound'))

function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <RouteTracker />
          <SiteNotice />
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Home />} />

              <Route element={<AuthLayout />}>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot" element={<Forgot />} />
                <Route path="/reset" element={<Forgot />} />
              </Route>

              <Route element={<PublicLayout />}>
                <Route path="/about" element={<About />} />
                <Route path="/help" element={<Help />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/:slug" element={<Blog />} />
              </Route>

              <Route element={<MainLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/chat" element={<Chat />} />
                <Route path="/tools" element={<Tools />} />
                <Route path="/history" element={<History />} />
                <Route path="/pricing" element={<Pricing />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/profile" element={<Profile />} />
                <Route
                  path="/checkout"
                  element={
                    <RequireAuth>
                      <Checkout />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <RequireAuth>
                      <Admin />
                    </RequireAuth>
                  }
                />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  )
}

export default App
