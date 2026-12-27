import { useEffect, useRef } from 'react'

/** Falling snow, petals, fireflies or leaves, drawn over the page (pointer-events: none). */
const SEASONS = {
  winter: { count: 120, colors: ['#ffffff', '#e0f2fe', '#c7d2fe'] },
  spring: { count: 45, colors: ['#fbcfe8', '#f9a8d4', '#fce7f3', '#fda4af'] },
  summer: { count: 40, colors: ['#fde047', '#facc15', '#fef08a'] },
  autumn: { count: 40, colors: ['#f97316', '#ea580c', '#facc15', '#b45309', '#dc2626'] },
}

function make(season, w, h, anywhere) {
  const cfg = SEASONS[season]
  return {
    x: Math.random() * w,
    y: anywhere ? Math.random() * h : -20,
    r: season === 'winter' ? 1 + Math.random() * 2.6 : 4 + Math.random() * 6,
    vy: season === 'summer' ? 0 : season === 'winter' ? 0.4 + Math.random() * 0.9 : 0.6 + Math.random() * 0.9,
    vx: (Math.random() - 0.5) * 0.4,
    rot: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.04,
    phase: Math.random() * Math.PI * 2,
    color: cfg.colors[(Math.random() * cfg.colors.length) | 0],
  }
}

function drawLeaf(ctx, p) {
  ctx.beginPath()
  ctx.moveTo(0, -p.r)
  ctx.quadraticCurveTo(p.r, 0, 0, p.r)
  ctx.quadraticCurveTo(-p.r, 0, 0, -p.r)
  ctx.fill()
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'
  ctx.lineWidth = 0.8
  ctx.beginPath()
  ctx.moveTo(0, -p.r)
  ctx.lineTo(0, p.r)
  ctx.stroke()
}

function drawPetal(ctx, p) {
  ctx.beginPath()
  ctx.ellipse(0, 0, p.r * 0.55, p.r, 0, 0, Math.PI * 2)
  ctx.fill()
}

function SeasonCanvas({ season }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let w = 0
    let h = 0
    let parts = []
    let raf = 0

    function resize() {
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = Math.round(SEASONS[season].count * Math.min(1, (w * h) / (1400 * 900)) + 10)
      parts = Array.from({ length: n }, () => make(season, w, h, true))
    }

    function frame() {
      ctx.clearRect(0, 0, w, h)
      for (const p of parts) {
        p.phase += 0.02
        if (season === 'summer') {
          // Fireflies drift and pulse.
          p.x += Math.cos(p.phase * 0.7) * 0.4 + p.vx
          p.y += Math.sin(p.phase * 0.5) * 0.35
          const glow = 0.35 + 0.65 * Math.max(0, Math.sin(p.phase * 1.3))
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.2)
          g.addColorStop(0, `rgba(253, 224, 71, ${glow})`)
          g.addColorStop(1, 'rgba(253, 224, 71, 0)')
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r * 2.2, 0, Math.PI * 2)
          ctx.fill()
          if (p.x < -20) p.x = w + 20
          if (p.x > w + 20) p.x = -20
          if (p.y < -20) p.y = h + 20
          if (p.y > h + 20) p.y = -20
          continue
        }
        p.y += p.vy
        p.x += p.vx + Math.sin(p.phase) * (season === 'winter' ? 0.35 : 0.9)
        p.rot += p.spin
        if (p.y > h + 20 || p.x < -30 || p.x > w + 30) Object.assign(p, make(season, w, h, false))
        ctx.fillStyle = p.color
        if (season === 'winter') {
          ctx.globalAlpha = 0.85
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
          ctx.fill()
          ctx.globalAlpha = 1
          continue
        }
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.scale(1, 0.6 + 0.4 * Math.abs(Math.sin(p.phase)))
        if (season === 'autumn') drawLeaf(ctx, p)
        else drawPetal(ctx, p)
        ctx.restore()
      }
      if (!reduce && !document.hidden) raf = requestAnimationFrame(frame)
    }

    function onVisible() {
      cancelAnimationFrame(raf)
      if (!document.hidden && !reduce) raf = requestAnimationFrame(frame)
    }

    resize()
    frame()
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [season])

  return <canvas ref={ref} className="season-canvas" aria-hidden="true" />
}

export default SeasonCanvas
