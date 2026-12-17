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

  test('the renewal action opens a construction enquiry without submitting anything', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.vk-home-hero .vk-quote')).toHaveAttribute('href', '/contact?interest=general')
    await page.locator('#renewal .vk-quote').click()
    await expect(page).toHaveURL(/\/contact\?interest=construction$/)
    await expect(page.locator('#interestType')).toHaveValue('Construction')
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
