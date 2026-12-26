import { useEffect, useRef } from 'react'

/** Counts from 0 to `end` once the number scrolls into view. */
function CountUp({ end, duration = 1400, suffix = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    let raf = 0
    function run() {
      const start = performance.now()
      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1)
        const eased = 1 - Math.pow(1 - p, 3)
        el.textContent = Math.round(end * eased).toLocaleString() + suffix
        if (p < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        run()
        io.disconnect()
      }
    })
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [end, duration, suffix])

  return <span ref={ref}>0{suffix}</span>
}

export default CountUp
