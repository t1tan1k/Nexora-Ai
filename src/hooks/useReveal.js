import { useEffect } from 'react'

/**
 * Adds `.visible` to every `.reveal` element once it reaches the viewport
 * (or has already been scrolled past, so fast scrolling never skips one).
 */
export function useReveal() {
  useEffect(() => {
    let frame = 0
    function check() {
      const limit = window.innerHeight * 0.9
      document.querySelectorAll('.reveal:not(.visible)').forEach((el) => {
        if (el.getBoundingClientRect().top < limit) el.classList.add('visible')
      })
    }
    function onScroll() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(check)
    }
    check()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])
}
