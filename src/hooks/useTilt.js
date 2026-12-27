import { useEffect } from 'react'

const SELECTOR = '.tool-card, .stat-card, .feature-card, .plan'
const MAX = 7 // degrees
const MAGNET = 6 // px a primary button moves toward the cursor

/** Cards matching SELECTOR tilt toward the mouse in 3D; primary buttons lean toward it like a magnet. */
export function useTilt() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let current = null
    let button = null

    function reset(card) {
      card?.style.removeProperty('--rx')
      card?.style.removeProperty('--ry')
    }

    function magnet(e) {
      const btn = e.target instanceof Element ? e.target.closest('.btn-primary') : null
      if (btn !== button) {
        button?.style.removeProperty('--bx')
        button?.style.removeProperty('--by')
        button = btn
      }
      if (!btn) return
      const r = btn.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5
      const y = (e.clientY - r.top) / r.height - 0.5
      btn.style.setProperty('--bx', `${(x * MAGNET * 2).toFixed(1)}px`)
      btn.style.setProperty('--by', `${(y * MAGNET).toFixed(1)}px`)
    }

    function onMove(e) {
      if (e.pointerType !== 'mouse') return
      magnet(e)
      const card = e.target instanceof Element ? e.target.closest(SELECTOR) : null
      if (card !== current) {
        reset(current)
        current = card
      }
      if (!card) return
      const r = card.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5
      const y = (e.clientY - r.top) / r.height - 0.5
      card.style.setProperty('--rx', `${(-y * MAX).toFixed(2)}deg`)
      card.style.setProperty('--ry', `${(x * MAX).toFixed(2)}deg`)
    }

    function onLeave() {
      reset(current)
      current = null
    }

    document.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      document.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      reset(current)
    }
  }, [])
}
