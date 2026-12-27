import { useEffect, useRef } from 'react'
import { runCanvas, tone } from './canvasLoop'

/**
 * "Nomad": sparks rise from the hearth of a yurt, sway, flicker and fade.
 * The mouse fans them aside; a page change (or a click) throws up a burst.
 */
function createEmbers(ctx, state) {
  let sparks = []

  function spawn(s, anywhere) {
    s.x = Math.random()
    s.y = anywhere ? Math.random() : 1.02 + Math.random() * 0.08
    s.r = 0.6 + Math.random() * 1.9
    s.vy = 0.018 + Math.random() * 0.05
    s.sway = 0.4 + Math.random() * 1.6
    s.phase = Math.random() * Math.PI * 2
    s.life = 0.55 + Math.random() * 0.45 // fades out before reaching this height (0 = top)
    s.tint = Math.random()
    s.vx = 0
    return s
  }

  return {
    resize() {
      const count = Math.round(Math.min(220, Math.max(70, (state.w * state.h) / 9000)))
      sparks = Array.from({ length: count }, () => spawn({}, true))
    },
    frame(dt) {
      const { w, h, palette, pointer, boost } = state
      const light = palette.light
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = light ? 'source-over' : 'lighter'
      const gold = tone(palette.secondary, light ? -0.15 : 0.15)
      const fire = tone(palette.primary, light ? -0.1 : 0.3)
      const white = light ? tone(palette.primary, -0.4) : '255, 236, 200'
      const lift = 1 + boost * boost * 5
      const px = pointer.x * w
      const py = pointer.y * h

      for (const s of sparks) {
        s.phase += dt * s.sway
        s.y -= s.vy * dt * lift
        let x = s.x * w + Math.sin(s.phase) * 14 * s.sway
        const y = s.y * h
        // The cursor fans sparks aside, like a hand over a fire.
        const dx = x - px
        const dy = y - py
        const d2 = dx * dx + dy * dy
        if (d2 < 140 * 140) s.vx += (dx / Math.sqrt(d2 + 1)) * dt * 0.08
        s.vx *= 1 - dt * 1.5
        s.x += s.vx * dt

        const height = 1 - s.y // 0 at the bottom, 1 at the top
        if (s.y < 1 - s.life - 0.35 || s.x < -0.05 || s.x > 1.05) {
          spawn(s, false)
          continue
        }
        const fade = Math.max(0, Math.min(1, (s.life + 0.35 - height) / 0.35)) * Math.min(1, (1.05 - s.y) * 6)
        const flicker = 0.65 + 0.35 * Math.sin(s.phase * 3.1)
        const alpha = fade * flicker * (light ? 0.5 : 0.85)
        if (alpha <= 0.01) continue
        const color = s.tint < 0.55 ? gold : s.tint < 0.9 ? fire : white
        const r = s.r * (1 + boost * 0.6)

        const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 5)
        glow.addColorStop(0, `rgba(${color}, ${alpha * 0.55})`)
        glow.addColorStop(1, `rgba(${color}, 0)`)
        ctx.fillStyle = glow
        ctx.beginPath()
        ctx.arc(x, y, r * 5, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = `rgba(${color}, ${alpha})`
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalCompositeOperation = 'source-over'
    },
  }
}

function EmberCanvas() {
  const ref = useRef(null)
  useEffect(() => runCanvas(ref.current, createEmbers), [])
  return <canvas ref={ref} className="bg-canvas" />
}

export default EmberCanvas
