import { test, expect } from '@playwright/test'

test.describe('Homepage', () => {
  test('loads and shows hero content', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/varl[ıi]\s*kent/i)
    // Hero section visible
    const hero = page.locator('main .vk-home-hero h1')
    await expect(hero).toBeVisible()
  })

  test('the five hero shortcuts have distinct service routes', async ({ page }) => {
    await page.goto('/')
    const shortcuts = page.locator('.vk-home-hero .vk-shortcut')
    await expect(shortcuts).toHaveCount(5)
    const targets = ['/architecture', '/interior-design', '/renovation', '/construction', '/properties']
    for (const [index, path] of targets.entries()) {
      await expect(shortcuts.nth(index)).toBeVisible()
      await expect(shortcuts.nth(index)).toHaveAttribute('href', path)
    }
  })

  test('quotes open in-place for every service, with no unexpected submissions', async ({ page }) => {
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
    await expect(hero).toBeFocused()

    const inputs = ['Architecture', 'Interior Design', 'Renovation', 'Construction', 'General']
    const rows = page.locator('#services .vk-service-line')
    await expect(rows).toHaveCount(5)
    for (const [index, value] of inputs.entries()) {
      const row = rows.nth(index)
      await expect(row.getByRole('link')).toHaveAttribute('href', ['/architecture','/interior-design','/renovation','/construction','/properties'][index])
      await row.getByRole('button').click()
      await expect(interest).toHaveValue(value)
      if (index === 4) await expect(dialog.locator('textarea')).not.toHaveValue('')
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
    // Keep the test independent of a developer's API and of Google Fonts.
    await page.route('**/api/**', route => route.fulfill({
      json: { success: true, fields: {}, sections: {}, properties: [], reviews: [], partners: [], settings: null },
    }))
    await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ contentType: 'text/css', body: '' }))
    const errors = []
    page.on('console', msg => {
      if (msg.type() === 'error' && !/^Failed to preconnect to https:\/\/fonts\.(?:gstatic|googleapis)\.com\//.test(msg.text())) {
        errors.push(msg.text())
      }
    })
    page.on('pageerror', err => errors.push(err.message))
    await page.goto('/')
    await expect(page.locator('.vk-home-hero h1')).toBeVisible()
    await page.waitForTimeout(2000)
    expect(errors).toEqual([])
  })
})

test('a project opens in place and starts a quote for the currently viewed service', async ({ page }) => {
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
  await expect(page.locator('.vk-published')).toBeVisible()
  const cards = page.locator('#home-work .vk-project')
  await expect(cards).toHaveCount(2)
  await cards.first().click()
  const panel = page.locator('dialog.vk-view')
  await expect(panel.locator('h2')).toHaveText('architecture')
  await panel.locator('.vk-next').click()
  await expect(panel.locator('.vk-text-link')).toHaveAttribute('href', '/interior-design')
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  await expect(cards.first()).toBeFocused()
  await cards.last().click()
  await panel.locator('.vk-quote').click()
  await expect(panel).toHaveCount(0)
  await expect(page.locator('#home-quote-interest')).toHaveValue('Interior Design')
  await page.keyboard.press('Escape')
  await expect(cards.last()).toBeFocused()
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

test('the first viewport avoids unfiltered listing downloads and defers covers until scrolling', async ({ page }) => {
  const requests = []
  await page.route('**/api/**', route => {
    requests.push(new URL(route.request().url()).pathname)
    return route.fulfill({ json: { success: true, fields: {}, sections: {}, properties: [], reviews: [], partners: [], settings: null } })
  })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.locator('.vk-pick')).toHaveCount(6)
  await expect(page.locator('.vk-pick img')).toHaveCount(0)
  await page.locator('.vk-pick').first().scrollIntoViewIfNeeded()
  await expect(page.locator('.vk-pick img')).toHaveCount(6)
  await expect.poll(() => page.locator('.vk-pick img').first().evaluate(img => img.naturalWidth)).toBeGreaterThan(0)
  expect(requests).toContain('/api/properties')
  expect(requests).not.toContain('/api/properties/sale')
  expect(requests).not.toContain('/api/properties/rent')
})
