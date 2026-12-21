// Reuse the final, localised label so the percent sign stays on the correct
// side. The accessible value and the layout stay fixed throughout the count.
export function installHomeMotion(root) {
  if (!root || typeof IntersectionObserver === 'undefined' || typeof window.matchMedia !== 'function') return () => {}
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const active = new Map()
  const targets = root.querySelectorAll([
    '.vk-figures > div', '.vk-story', '.vk-services > :first-child', '.vk-service-line',
    '.vk-journey', '.vk-journey-head', '.vk-steps', '.vk-steps li', '.vk-pick', '.vk-case',
    '.vk-listings a', '.vk-property-action',
  ].join(', '))
  const finish = () => {
    for (const [number, state] of active) {
      cancelAnimationFrame(state.frame)
      number.textContent = state.final
    }
    active.clear()
  }
  const count = number => {
    const final = number.textContent
    const target = Number(number.dataset.count)
    if (!target || !Number.isFinite(target)) return
    const suffix = final.endsWith('+') ? '+' : ''
    const format = new Intl.NumberFormat(root.lang || 'tr', number.dataset.percent === 'true'
      ? { style: 'percent', maximumFractionDigits: 0 } : {})
    const state = { final, frame: 0, previous: null }
    const start = performance.now()
    const tick = time => {
      const progress = Math.max(0, Math.min(1, (time - start) / 1350))
      if (progress >= 1) {
        number.textContent = final
        active.delete(number)
        return
      }
      const value = Math.round(target * (1 - Math.pow(1 - progress, 3)))
      // Smaller counts can hold a value for many frames. Preserve the text
      // node until the visible integer actually changes.
      if (value !== state.previous) {
        state.previous = value
        number.textContent = number.dataset.percent === 'true' ? format.format(value / 100) : format.format(value) + suffix
      }
      state.frame = requestAnimationFrame(tick)
    }
    active.set(number, state)
    tick(start)
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      const el = entry.target
      observer.unobserve(el)
      if (reduced.matches) continue
      el.classList.add('vk-in-view')
      const number = el.querySelector('[data-count]')
      if (number) count(number)
    }
  }, { rootMargin: '0px 0px -10px 0px', threshold: 0 })
  const adapt = () => {
    if (reduced.matches) {
      observer.disconnect()
      finish()
    } else {
      for (const item of targets) if (!item.classList.contains('vk-in-view')) observer.observe(item)
    }
  }
  adapt()
  if (reduced.addEventListener) reduced.addEventListener('change', adapt)
  else reduced.addListener(adapt)
  return () => {
    observer.disconnect()
    if (reduced.removeEventListener) reduced.removeEventListener('change', adapt)
    else reduced.removeListener(adapt)
    finish()
    for (const el of targets) el.classList.remove('vk-in-view')
  }
}
