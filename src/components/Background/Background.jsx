import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useApp } from '../../hooks/useApp'
import { useTilt } from '../../hooks/useTilt'
import { BACKGROUNDS } from './backgrounds'
import { WARP_EVENT } from './canvasLoop'
import EmberCanvas from './EmberCanvas'
import './Background.scss'

/**
 * Page background. The style is chosen in Settings: nomad (yurt crown, shyrdak pattern and rising sparks, default)
 * or minimal (still gradient).
 * `vivid` makes it brighter, for the landing and sign-in pages.
 */
function Background({ vivid = false }) {
  const { settings } = useApp()
  const { pathname } = useLocation()
  const sceneRef = useRef(null)
  const firstPath = useRef(pathname)
  useTilt()

  const style = BACKGROUNDS.includes(settings.backdrop) ? settings.backdrop : BACKGROUNDS[0]

  // Each page change is a small jump through space.
  useEffect(() => {
    if (pathname === firstPath.current) return
    firstPath.current = pathname
    window.dispatchEvent(new Event(WARP_EVENT))
  }, [pathname])

  useEffect(() => {
    const scene = sceneRef.current
    let frame = 0
    function onMove(e) {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        scene.style.setProperty('--mx', `${e.clientX}px`)
        scene.style.setProperty('--my', `${e.clientY}px`)
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return (
    <>
      <div className={`bg-scene bg-${style} ${vivid ? 'vivid' : ''}`} ref={sceneRef} aria-hidden="true">
        {style === 'nomad' && (
          <>
            <div className="bg-hearth" />
            <div className="bg-pattern" />
            <div className="bg-tunduk" />
            <EmberCanvas />
          </>
        )}
        {style === 'minimal' && <div className="bg-minimal" />}
        <div className="bg-spotlight" />
        <div className="bg-vignette" />
        <div className="bg-noise" />
      </div>
    </>
  )
}

export default Background
