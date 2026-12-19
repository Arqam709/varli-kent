import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('**/api/**', route => route.fulfill({
    json: { fields: {}, sections: {}, reviews: [], partners: [], properties: [], settings: null },
  }))
  await page.route('https://fonts.googleapis.com/**', route => route.abort())
  await page.emulateMedia({ reducedMotion: 'no-preference' })
})

for (const fallback of [false, true]) {
  test('home reveal follows scrolling and reverses' + (fallback ? ' without native timelines' : ''), async ({ page }) => {
    if (fallback) {
      await page.addInitScript(() => {
        const supports = CSS.supports.bind(CSS)
        CSS.supports = (prop, ...args) => prop !== 'animation-timeline' && supports(prop, ...args)
      })
      await page.setViewportSize({ width: 320, height: 400 })
    }
    await page.goto('/')
    const track = page.locator('.vk-hero-track')
    const heading = track.locator('h1')
    const brand = track.locator('.vk-brand-reveal')
    const lastService = track.locator('.vk-shortcut').last()
    await expect(track).toHaveAttribute('data-motion', fallback ? 'fallback' : /native|fallback/)
    await expect(heading).toBeVisible()
    await expect(brand).toHaveCSS('opacity', '0')

    const scroll = fraction => track.evaluate((el, value) => {
      const heroHeight = el.firstElementChild.offsetHeight
      const pinStart = el.getBoundingClientRect().top + window.scrollY + Math.max(0, heroHeight - window.innerHeight)
      window.scrollTo({ top: pinStart + value * (el.offsetHeight - heroHeight), behavior: 'instant' })
    }, fraction)

    await scroll(0)
    await expect(lastService).toBeInViewport({ ratio: 0.99 })
    await scroll(0.67)
    await expect(brand).toHaveCSS('opacity', '1')
    await expect(track.locator('.vk-brand-tagline')).toHaveCSS('opacity', '1')
    await expect(lastService).toBeHidden()
    await scroll(1.05)
    await expect(brand).toHaveCSS('opacity', '0')
    await expect(track.locator('.vk-hero-shade')).toHaveCSS('opacity', '0.85')
    await expect(track.locator('.vk-hero-mist')).toHaveCSS('opacity', '1')
    await scroll(0)
    await expect(lastService).toBeVisible()
    await expect(heading).toBeVisible()

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(track).not.toHaveAttribute('data-motion', /./)
    await expect(track.locator('.vk-home-hero')).toHaveCSS('position', 'relative')
    await expect(lastService).toBeVisible()
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await expect(track).toHaveAttribute('data-motion', /native|fallback/)
    await expect(heading).toBeVisible()
  })
}
