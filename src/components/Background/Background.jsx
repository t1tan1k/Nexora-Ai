import { useApp } from '../../hooks/useApp'
import { useTilt } from '../../hooks/useTilt'
import { BACKGROUNDS } from './backgrounds'
import './Background.scss'

/**
 * Page background, chosen in Settings: calm (soft warm light drifting very slowly, the default) or minimal (plain).
 * Only transform and opacity move, so it stays smooth on phones. `vivid` is a little brighter, for the landing page.
 */
function Background({ vivid = false }) {
  const { settings } = useApp()
  useTilt()
  const style = BACKGROUNDS.includes(settings.backdrop) ? settings.backdrop : BACKGROUNDS[0]

  return (
    <div className={`bg-scene bg-${style} ${vivid ? 'vivid' : ''}`} aria-hidden="true">
      {style === 'calm' && (
        <>
          <div className="bg-glow g1" />
          <div className="bg-glow g2" />
        </>
      )}
    </div>
  )
}

export default Background
