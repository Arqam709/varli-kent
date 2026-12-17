// One position at a time, including the window that crosses the end of the list.
export function visibleEntries(items, start, size) {
  return Array.from({ length: Math.min(items.length, size) }, (_, i) => items[(start + i) % items.length])
}

// The renderer owns the slides. The controller owns the timer and input events.
export function connectRail(root, length, update) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
  const cleanup = []
  const listen = (el, event, fn) => {
    el.addEventListener(event, fn)
    cleanup.push(() => el.removeEventListener(event, fn))
  }
  let index = 0
  let paused = reduce.matches
  let hovering = false
  let visible = typeof IntersectionObserver === 'undefined'
  let timer
  let touch
  const rtl = getComputedStyle(root).direction === 'rtl' ? -1 : 1

  function schedule() {
    clearTimeout(timer)
    if (!paused && visible && !hovering && !document.hidden) {
      timer = setTimeout(() => move(1), 5000)
    }
  }
  function move(step) {
    index = (index + step + length) % length
    update({ index, paused })
    schedule()
  }
  function pause() {
    paused = true
    move(0)
  }

  if (!visible) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      schedule()
    })
    observer.observe(root)
    cleanup.push(() => observer.disconnect())
  }
  listen(document, 'visibilitychange', schedule)
  if (reduce.addEventListener) listen(reduce, 'change', pause)
  listen(root, 'pointerenter', e => {
    hovering = e.pointerType === 'mouse'
    schedule()
  })
  listen(root, 'pointerleave', () => { hovering = false; schedule() })
  // Pause for keyboard navigation or when a link would rotate out of focus.
  listen(root, 'focusin', e => {
    if (e.target.closest('.vk-rail-items') || (window.CSS?.supports('selector(:focus-visible)') && e.target.matches(':focus-visible'))) pause()
  })
  listen(root, 'click', e => {
    const control = e.target.closest('button')
    if (!control) return
    if (control.hasAttribute('data-toggle')) {
      paused = !paused
      hovering = false
      move(0)
    } else if (control.dataset.step) move(Number(control.dataset.step))
  })
  listen(root, 'keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return
    e.preventDefault()
    const step = (e.key === 'ArrowRight' ? 1 : -1) * rtl
    root.querySelector('[data-step="' + step + '"]').focus({ preventScroll: true })
    move(step)
  })
  listen(root, 'touchstart', e => {
    touch = e.touches.length === 1 ? e.touches[0] : null
    clearTimeout(timer)
  })
  listen(root, 'touchcancel', () => { touch = null; schedule() })
  listen(root, 'touchend', e => {
    if (!touch) return schedule()
    const dx = e.changedTouches[0].clientX - touch.clientX
    const dy = e.changedTouches[0].clientY - touch.clientY
    touch = null
    if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.5)) move(-Math.sign(dx) * rtl)
    else schedule()
  })
  move(0)
  return () => {
    clearTimeout(timer)
    cleanup.forEach(dispose => dispose())
  }
}
