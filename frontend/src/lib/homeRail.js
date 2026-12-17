// Both rails share only the last change time of their own references section.
const lastChange = new WeakMap()
const separation = 1800

export function visibleEntries(items, start, size) {
  return Array.from({ length: Math.min(items.length, size) }, (_, i) => items[(start + i) % items.length])
}

export function connectRail(root, length, update) {
  const group = root.closest('.vk-reference-grid') || root
  const interval = root.dataset.size === '3' ? 7000 : 12000
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
  const cleanup = []
  const listen = (el, event, fn) => {
    el.addEventListener(event, fn)
    cleanup.push(() => el.removeEventListener(event, fn))
  }
  let index = 0
  let hovering = false
  let focused = false
  let visible = typeof IntersectionObserver === 'undefined'
  let timer
  let touch
  const direction = () => getComputedStyle(root).direction === 'rtl' ? -1 : 1
  const canRotate = () => visible && !reduce.matches && !hovering && !focused && !touch && !document.hidden

  function schedule() {
    clearTimeout(timer)
    if (canRotate()) timer = setTimeout(advance, interval)
  }
  function advance() {
    if (!canRotate()) return
    // Independent timers can coincide after scrolling, a manual change or a late frame.
    const last = lastChange.get(group)
    const wait = last === undefined ? 0 : separation - (performance.now() - last)
    if (wait > 0) timer = setTimeout(advance, Math.ceil(wait))
    else move(1, false)
  }
  function move(step, manual = true) {
    index = (index + step + length) % length
    lastChange.set(group, performance.now())
    update({ index, manual })
    schedule()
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
  if (reduce.addEventListener) listen(reduce, 'change', schedule)
  else {
    reduce.addListener(schedule)
    cleanup.push(() => reduce.removeListener(schedule))
  }
  listen(root, 'pointerenter', e => {
    if (e.pointerType === 'mouse') { hovering = true; schedule() }
  })
  listen(root, 'pointerleave', () => { hovering = false; schedule() })
  listen(root, 'focusin', e => {
    focused = Boolean(e.target.closest('.vk-rail-items')) ||
      !window.CSS?.supports('selector(:focus-visible)') || e.target.matches(':focus-visible')
    schedule()
  })
  listen(root, 'focusout', () => { focused = false; schedule() })
  listen(root, 'click', e => {
    const control = e.target.closest('button[data-step]')
    if (control) move(Number(control.dataset.step))
  })
  listen(root, 'keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return
    e.preventDefault()
    const step = (e.key === 'ArrowRight' ? 1 : -1) * direction()
    root.querySelector('[data-step="' + step + '"]').focus({ preventScroll: true })
    focused = true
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
    if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.5)) move(-Math.sign(dx) * direction())
    else schedule()
  })
  update({ index, manual: false })
  schedule()
  return () => {
    visible = false
    clearTimeout(timer)
    cleanup.forEach(dispose => dispose())
  }
}
