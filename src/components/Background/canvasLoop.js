import { readPalette, watchPalette } from './palette'

/** Fired on page changes: the canvas backgrounds answer with a short burst of speed. */
export const WARP_EVENT = 'nexora:warp'

/**
 * Runs a canvas scene full-screen: handles size and pixel ratio, the pointer, theme and accent changes,
 * pausing in background tabs and reduced motion (one still frame).
 * `createScene(ctx, state)` returns `{ resize(), frame(dt) }`; `state.boost` (0..1) decays on its own.
 */
export function runCanvas(canvas, createScene) {
  const ctx = canvas.getContext('2d')
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
  const state = { w: 0, h: 0, palette: readPalette(), pointer: { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }, boost: reduce ? 0 : 1, reduce }
  const scene = createScene(ctx, state)
  let raf = 0
  let last = 0

  function resize() {
    state.w = window.innerWidth
    state.h = window.innerHeight
    canvas.width = Math.round(state.w * dpr)
    canvas.height = Math.round(state.h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    scene.resize()
    if (reduce) scene.frame(0)
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - (last || now)) / 1000)
    last = now
    const p = state.pointer
    p.x += (p.tx - p.x) * Math.min(1, dt * 3)
    p.y += (p.ty - p.y) * Math.min(1, dt * 3)
    state.boost = Math.max(0, state.boost - dt * 0.9)
    scene.frame(dt)
    raf = requestAnimationFrame(loop)
  }

  function start() {
    if (reduce || raf) return
    last = 0
    raf = requestAnimationFrame(loop)
  }

  function stop() {
    cancelAnimationFrame(raf)
    raf = 0
  }

  const onMove = (e) => {
    state.pointer.tx = e.clientX / state.w
    state.pointer.ty = e.clientY / state.h
  }
  const onBoost = (amount) => () => {
    state.boost = Math.max(state.boost, amount)
  }
  const onWarp = onBoost(1)
  const onDown = onBoost(0.55)
  const onVisibility = () => (document.hidden ? stop() : start())
  const unwatch = watchPalette((palette) => {
    state.palette = palette
    if (reduce) scene.frame(0)
  })

  resize()
  start()
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('pointerdown', onDown, { passive: true })
  window.addEventListener(WARP_EVENT, onWarp)
  document.addEventListener('visibilitychange', onVisibility)

  return () => {
    stop()
    unwatch()
    window.removeEventListener('resize', resize)
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerdown', onDown)
    window.removeEventListener(WARP_EVENT, onWarp)
    document.removeEventListener('visibilitychange', onVisibility)
  }
}

/** "r, g, b" of a color mixed toward white (amount > 0) or black (amount < 0). */
export function tone([r, g, b], amount = 0) {
  const to = amount > 0 ? 255 : 0
  const k = Math.abs(amount)
  return `${Math.round(r + (to - r) * k)}, ${Math.round(g + (to - g) * k)}, ${Math.round(b + (to - b) * k)}`
}
