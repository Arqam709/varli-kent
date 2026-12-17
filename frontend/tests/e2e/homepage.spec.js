import { test, expect } from '@playwright/test'

test.describe('Homepage', () => {
  test('loads and shows hero content', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/varlikent|varli/i)
    // Hero section visible
    const hero = page.locator('section').first()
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
