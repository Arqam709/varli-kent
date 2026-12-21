import { test, expect, focusOnClick } from './fixtures.js'

const useTurkish = page => page.addInitScript(() => {
  localStorage.setItem('vk_lang', 'tr')
  localStorage.setItem('vk_lang_explicit', '1')
})

test.describe('Homepage', () => {
  test('loads and shows hero content', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/varl[iı] ?kent/i)
    // Hero section visible
    const hero = page.locator('.vk-home-hero')
    await expect(hero).toBeVisible()
  })

  test('five hero shortcuts and their scrolling caption match the headline', async ({ page }) => {
    await useTurkish(page)
    await page.goto('/')
    const hero = page.locator('.vk-home-hero')
    await expect(hero.locator('h1')).toHaveText(/Beş hizmet,\s*tek çatı altında/)
    const shortcuts = hero.locator('.vk-shortcut')
    await expect(shortcuts).toHaveCount(5)
    const targets = ['/architecture', '/interior-design', '/renovation', '/properties', '/construction']
    for (const [index, path] of targets.entries()) {
      await expect(shortcuts.nth(index)).toBeVisible()
      await expect(shortcuts.nth(index)).toHaveAttribute('href', path)
    }
    await expect(hero.locator('.vk-brand-tagline')).toHaveText('Mimarlık · İç Mimarlık · Tadilat ve Renovasyon · Gayrimenkul · İnşaat')
    await expect(page.locator('#renewal .vk-renewal-details')).toHaveAttribute('href', '/kentsel-donusum-kat-karsiligi')
  })

  test('quotes open in-place for every service, with no unexpected submissions', async ({ page, browserName }) => {
    let posts = 0
    await page.route('**/api/contact', async route => {
      if (route.request().method() === 'POST') posts++
      await route.abort()
    })
    await page.route('**/api/contact/interests', route => route.fulfill({ json: { interests: [] } }))
    await page.goto('/')
    const dialog = page.locator('dialog.vk-home-quote')
    const interest = dialog.locator('#home-quote-interest')
    const hero = page.locator('.vk-home-hero .vk-quote')
    await hero.click()
    await expect(interest).toHaveValue('General')
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    if (focusOnClick(browserName)) await expect(hero).toBeFocused()

    const inputs = ['Architecture', 'Interior Design', 'Renovation', 'General', 'Construction']
    const rows = page.locator('#services .vk-service-line')
    await expect(rows).toHaveCount(5)
    for (const [index, value] of inputs.entries()) {
      const row = rows.nth(index)
      await expect(row.getByRole('link')).toHaveAttribute('href', ['/architecture','/interior-design','/renovation','/properties','/construction'][index])
      await row.getByRole('button').click()
      await expect(interest).toHaveValue(value)
      if (value === 'General') await expect(dialog.locator('textarea')).not.toHaveValue('')
      await dialog.locator('.vq-close').click()
    }
    await page.locator('#renewal .vk-quote').click()
    await expect(interest).toHaveValue('Construction')
    await expect(dialog.locator('textarea')).not.toHaveValue('')
    await page.keyboard.press('Escape')
    await expect(page).toHaveURL(/\/$/)
    expect(posts).toBe(0)
  })

  test('no JS console errors on load', async ({ page }) => {
    const errors = []
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
    page.on('pageerror', err => errors.push(err.message))
    await page.goto('/')
    await page.waitForTimeout(2000)
    // Filter out known non-critical errors (network failures for API in test env)
    const criticalErrors = errors.filter(e => !e.includes('api') && !e.includes('net::ERR') && !e.includes('fetch'))
    expect(criticalErrors).toHaveLength(0)
  })
})

test('a project opens in place and starts a quote for the currently viewed service', async ({ page, browserName }) => {
  await page.route('**/api/settings', route => route.fulfill({ json: {
    settings: { _id: 'test-office', showroomEnabled: { architecture: true, interior: true, renovation: false, construction: false } },
  } }))
  await page.route('**/api/page-content/*', route => route.fulfill({ json: { fields: {}, sections: {} } }))
  await page.route('**/api/showroom/*', route => {
    const key = route.request().url().split('/').pop()
    return route.fulfill({ json: { images: [{ title: key, url: '/favicon.svg?' + key }] } })
  })
  await page.route('**/api/contact/interests', route => route.fulfill({ json: { interests: [] } }))
  await page.route('**/api/contact', route => route.abort())
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  await page.locator('#services').scrollIntoViewIfNeeded()
  await page.locator('#renewal').scrollIntoViewIfNeeded()
  await page.locator('#projects .vk-more').click()
  const cards = page.locator('#home-work .vk-project')
  await expect(cards).toHaveCount(2)
  await cards.first().click()
  const panel = page.locator('dialog.vk-view')
  await expect(panel.locator('h2')).toHaveText('architecture')
  await panel.locator('.vk-next').click()
  await expect(panel.locator('.vk-text-link')).toHaveAttribute('href', '/interior-design')
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  if (focusOnClick(browserName)) await expect(cards.first()).toBeFocused()
  await cards.last().click()
  await panel.locator('.vk-quote').click()
  await expect(panel).toHaveCount(0)
  await expect(page.locator('#home-quote-interest')).toHaveValue('Interior Design')
  await page.keyboard.press('Escape')
  if (focusOnClick(browserName)) await expect(cards.last()).toBeFocused()
})

test('mobile service covers and property shortcuts prepare editable enquiries', async ({ page }) => {
  await page.route('**/api/contact/interests', route => route.fulfill({ json: { interests: [] } }))
  await page.route('**/api/contact', route => route.abort())
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  const cards = page.locator('.vk-pick')
  const interest = page.locator('#home-quote-interest')
  const message = page.locator('dialog.vk-home-quote textarea')
  await expect(cards).toHaveCount(6)
  const values = ['Architecture', 'Interior Design', 'Renovation', 'Selling', 'Construction', 'Architecture']
  for (const [index, value] of values.entries()) {
    await cards.nth(index).click()
    await page.locator('dialog.vk-view .vk-quote').click()
    await expect(interest).toHaveValue(value)
    await expect(message).not.toHaveValue('')
    await page.keyboard.press('Escape')
  }
  for (const value of ['Selling', 'Buying']) {
    await page.locator('.vk-property-action [data-quote="' + value.toLowerCase() + '"]').click()
    await expect(interest).toHaveValue(value)
    await expect(message).not.toHaveValue('')
    await message.fill('Beylikdüzü')
    await interest.selectOption('General')
    await expect(message).toHaveValue('Beylikdüzü')
    await page.keyboard.press('Escape')
  }
})

test('example pages work without CMS projects and return to the six open cards', async ({ page }) => {
  await page.route('**/api/contact/interests', route => route.fulfill({ json: { interests: [] } }))
  await page.route('**/api/contact', route => route.abort())
  await page.route('**/api/showroom/*', route => route.fulfill({ json: { images: [] } }))
  await page.route('**/api/page-content/*', route => route.fulfill({ json: { fields: {}, sections: {} } }))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/')
  const button = page.locator('.vk-more')
  const cards = page.locator('#home-work .vk-case')
  await expect(cards.first()).toBeHidden()
  await button.click()
  await expect(cards).toHaveCount(6)
  await expect(cards.last()).toBeVisible()
  await expect(page.locator('.vk-published')).toHaveCount(0)
  await cards.first().click()
  await expect(page).toHaveURL(/#calisma\/cafe$/)
  await expect(page.locator('.vk-case-copy section')).toHaveCount(3)
  await page.locator('.vk-case-copy .vk-quote').click()
  await expect(page.locator('#home-quote-interest')).toHaveValue('Interior Design')
  await page.keyboard.press('Escape')
  await page.goBack()
  await expect(cards.first()).toBeVisible()
  await cards.nth(4).click()
  await page.locator('.vk-case-next').click()
  await expect(page).toHaveURL(/#calisma\/rental$/)
  await page.reload()
  await page.locator('.vk-case-copy .vk-quote').click()
  await expect(page.locator('#home-quote-interest')).toHaveValue('Renting')
  await page.keyboard.press('Escape')
  await page.locator('.vk-case-nav a').click()
  await expect(button).toHaveAttribute('aria-expanded', 'true')
  await button.click()
  await expect(cards.first()).toBeHidden()
})

test('the three property brands are plain text in both places while contacts remain linked', async ({ page }) => {
  await useTurkish(page)
  const partners = ['Sahibinden', 'Hepsi Emlak', 'EmlakJet'].map((name, i) =>
    ({ _id: String(i), name, link: 'https://listings.example.test/' + i }))
  await page.route('**/api/partners', route => route.fulfill({ json: { partners } }))
  await page.goto('/')
  const names = page.locator('.vk-platforms strong')
  await expect(page.locator('#references #partners h2')).toHaveText('Çalıştığımız Firmalar')
  await expect(page.locator('#partners .vk-partner strong')).toHaveText(partners.map(item => item.name))
  await expect(page.locator('.vk-platforms > span')).toHaveText('İlanlarımızın yer aldığı platformlar')
  await expect(names).toHaveText(partners.map(item => item.name))
  await expect(page.locator('#partners a, .vk-platforms a, a[href*="listings.example.test"]')).toHaveCount(0)
  await expect(page.locator('#quote a[href="/contact"]')).toBeVisible()
  await expect(page.locator('#quote a[href*="wa.me"]')).toBeVisible()
  await expect(page.locator('a,button').filter({ hasText: /[\u2196\u2197]/ })).toHaveCount(0)
  await page.locator('#quote .vk-quote').click()
  await expect(page.locator('dialog.vk-home-quote')).toBeVisible()
})

test('a non-platform reference can still link to the company website', async ({ page }) => {
  const partners = [
    { name: 'Ofis', link: 'https://ofis.sahibinden.com/' },
    { name: 'Örnek Yapı', link: 'https://company.example.test/' },
  ]
  await page.route('**/api/partners', route => route.fulfill({ json: { partners } }))
  await page.goto('/#references')
  await expect(page.locator('#partners a')).toHaveCount(1)
  await expect(page.locator('#partners a')).toHaveAttribute('href', partners[1].link)
  await expect(page.locator('.vk-platforms strong')).toHaveText('Ofis')
})

test('the dark design stages sit between the light architecture gallery and project scope', async ({ page }) => {
  await useTurkish(page)
  const images = ['Marina 24', 'Villa', 'Daire'].map((title, index) =>
    ({ title, _id: String(index), url: '/images/architectureHero.webp' }))
  await page.route('**/api/showroom/architecture', route => route.fulfill({ json: { images } }))
  await page.goto('/architecture')
  await expect(page.locator('.va-page .vi-subtitle')).toContainText('Mimarımızın yaklaşık 30 yıllık deneyimiyle')
  const gallery = page.locator('#architecture-portfolio')
  await expect(gallery.locator('.vi-label')).toHaveText('Ekibimizin portföyünden')
  await expect(gallery.locator('.vwg-card')).toHaveCount(3)
  await expect(gallery).toHaveAttribute('data-tone', 'light')
  await expect(gallery.locator('.vwg')).not.toHaveAttribute('data-dark', 'true')
  const stages = page.locator('#architecture-portfolio + .va-process')
  await expect(stages).toHaveAttribute('data-tone', 'dark')
  await expect(stages.locator('li')).toHaveCount(4)
  await expect(page.locator('.va-process + .vi-services')).toHaveAttribute('data-tone', 'light')
  await expect(page.locator('.va-page .vi-last')).toHaveAttribute('data-tone', 'light')
  await gallery.locator('.vwg-card').first().click()
  await expect(page.locator('dialog.vwg-modal')).toBeVisible()
})

test('architecture keeps its projects link and scope through a temporary outage', async ({ page }) => {
  const gallery = page.locator('#architecture-portfolio')
  const url = '/images/architectureHero.webp'
  let failed = false
  let release
  const pending = new Promise(resolve => { release = resolve })
  await page.route('**/api/showroom/architecture', async route => {
    if (!failed) {
      failed = true
      return route.fulfill({ status: 503, json: { success: false } })
    }
    await pending
    return route.fulfill({ json: { images: [
      { title: 'Marina 24', url }, { title: 'Private', url, visible: false },
    ] } })
  })
  await page.goto('/architecture')
  try {
    await expect(page.locator('a[href="#architecture-portfolio"]')).toBeVisible()
    await expect(gallery.getByRole('status')).toBeVisible()
    await expect(page.locator('.vi-services article')).toHaveCount(4)
  } finally {
    release()
  }
  await expect(gallery.locator('.vwg-card')).toHaveCount(1)
  await expect(gallery.locator('.vwg-card')).toContainText('Marina 24')
  await expect(page.locator('#architecture-portfolio + .va-process + .vi-services')).toBeVisible()
})

test('architecture lets visitors reload only the gallery after a failed retry', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('vk_lang', 'tr'))
  let restored = false
  await page.route('**/api/showroom/architecture', route => restored
    ? route.fulfill({ json: { images: [{ title: 'Marina 24', url: '/images/architectureHero.webp' }] } })
    : route.abort('failed'))
  await page.goto('/architecture')
  const gallery = page.locator('#architecture-portfolio')
  const retry = gallery.getByRole('button', { name: 'Tekrar dene' })
  await expect(retry).toBeVisible()
  await expect(page.locator('.vi-services article')).toHaveCount(4)
  const field = page.locator('.va-plot input').first()
  await field.fill('İstanbul')
  restored = true
  await retry.click()
  await expect(gallery.locator('.vwg-card')).toContainText('Marina 24')
  await expect(field).toHaveValue('İstanbul')
})

test('a genuinely empty architecture gallery leaves the scope visible without a dead link', async ({ page }) => {
  await page.goto('/architecture')
  await expect(page.locator('.vi-services article')).toHaveCount(4)
  await expect(page.locator('#architecture-portfolio, a[href="#architecture-portfolio"]')).toHaveCount(0)
})

test('regional service links preserve the shared page and preselect the requested project', async ({ page }) => {
  await useTurkish(page)
  const path = '/kentsel-donusum-kat-karsiligi'
  for (const [topic, intent, field] of [['kat-karsiligi', 'land', 'area'], ['kentsel-donusum', 'urban', 'units']]) {
    await page.goto(path + '?konu=' + topic + '&utm_source=google')
    await expect(page.locator('.vku-form [data-intent="' + intent + '"]')).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.vku-form [name="' + field + '"]')).toBeVisible()
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.varlikent.com' + path)
    await page.locator('.vku-form [aria-pressed="false"]').click()
    await expect(page.locator('.vku-form [name="' + field + '"]')).toHaveCount(0)
  }
})
