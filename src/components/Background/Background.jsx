import { useEffect, useRef } from 'react'
import './Background.scss'

/** Animated aurora background: drifting color blobs, moving grid and a cursor spotlight. */
function Background() {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    let frame = 0
    function onMove(e) {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        el.style.setProperty('--mx', `${e.clientX}px`)
        el.style.setProperty('--my', `${e.clientY}px`)
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return (
    <div className="bg-scene" ref={ref} aria-hidden="true">
      <div className="bg-grid" />
      <div className="bg-blob blob-1" />
      <div className="bg-blob blob-2" />
      <div className="bg-blob blob-3" />
      <div className="bg-spotlight" />
      <div className="bg-noise" />
    </div>
  )
}

export default Background
