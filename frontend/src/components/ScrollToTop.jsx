import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const portfolios = {
  '/architecture': '#architecture-portfolio',
  '/interior-design': '#interior-portfolio',
}

// The destination gallery mounts only after the service module and its CMS
// records arrive. A disabled or empty gallery must leave the hero usable.
function followPortfolio(id) {
  const input = new AbortController()
  const observer = new MutationObserver(reveal)
  const timeout = window.setTimeout(stop, 8000)

  function stop() {
    observer.disconnect()
    window.clearTimeout(timeout)
    input.abort()
  }

  function reveal() {
    const section = document.getElementById(id)
    if (!section || !section.getClientRects().length) return
    stop()
    const header = document.querySelector('.vk-nav-bar')?.offsetHeight || 0
    window.scrollTo({ top: window.scrollY + section.getBoundingClientRect().top - header, behavior: 'instant' })
  }

  // A visitor who has started browsing takes precedence over a late response.
  for (const event of ['wheel', 'touchmove', 'pointerdown', 'keydown']) {
    window.addEventListener(event, stop, { signal: input.signal, passive: true })
  }
  observer.observe(document.body, { childList: true, subtree: true })
  reveal()
  return stop
}

export default function ScrollToTop() {
  const { pathname, hash } = useLocation()
  const portfolio = portfolios[pathname] === hash ? hash.slice(1) : ''

  // Keep same-page anchors and the homepage's own scroll handling intact.
  useEffect(() => {
    // A new route should not scroll through the previous page's entire height.
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])

  useEffect(() => {
    if (!portfolio) return
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    return followPortfolio(portfolio)
  }, [portfolio])

  return null
}
