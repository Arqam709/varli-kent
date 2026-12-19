// No global animation ticker, pin spacer or refresh of unrelated scroll areas.
// CSS follows the view timeline directly in supporting browsers.
export function installHeroMotion(hero) {
  if (!hero || typeof ResizeObserver !== 'function' || !window.CSS?.supports('overflow', 'clip')) return
  const native = CSS.supports('animation-timeline', '--vk-hero') &&
    CSS.supports('animation-range', 'contain calc(100% - 1px) contain 100%')
  if (!native && !hero.getAnimations) return

  const track = hero.parentElement
  track.dataset.motion = native ? 'native' : 'fallback'
  let start = 0
  let length = 0
  let pending = 0
  let last = -1
  let effects

  // Older browsers use the same CSS keyframes, paused. Seek only when
  // scrolling, at most once a frame, with no layout reads in the scroll path.
  const seek = () => {
    pending = 0
    const progress = Math.min(1, Math.max(0, (window.scrollY - start) / length))
    if (last === progress) return
    last = progress
    for (const effect of effects) effect.currentTime = progress * 1000
  }
  const scroll = () => {
    if (pending || (last === 1 && window.scrollY >= start + length) ||
        (last === 0 && window.scrollY <= start)) return
    pending = requestAnimationFrame(seek)
  }
  const measure = () => {
    const height = hero.offsetHeight
    if (!native) {
      length = Math.max(1, track.offsetHeight - height)
      start = track.getBoundingClientRect().top + window.scrollY + Math.max(0, height - window.innerHeight)
      scroll()
    }
    track.style.setProperty('--hero-height', height + 'px')
  }
  if (!native) {
    effects = hero.getAnimations({ subtree: true }).filter(effect => effect.animationName?.startsWith('vk-hero-'))
    if (!effects.length) {
      delete track.dataset.motion
      return
    }
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', measure)
  }
  measure()
  const resize = new ResizeObserver(measure)
  resize.observe(hero)
  if (!native) resize.observe(track)

  return () => {
    resize.disconnect()
    if (!native) {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', measure)
      cancelAnimationFrame(pending)
    }
    delete track.dataset.motion
    track.style.removeProperty('--hero-height')
  }
}
