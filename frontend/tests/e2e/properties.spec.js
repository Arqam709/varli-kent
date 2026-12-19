import { test, expect } from '@playwright/test'

test.describe('Properties Pages', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/properties/areas', route => route.fulfill({
      json: { success: true, areas: [{ district: 'Beylikdüzü', count: 1 }] },
    }))
    await page.route(/\/api\/properties(\?.*)?$/, route => route.fulfill({
      json: { success: true, properties: [], total: 0, count: 0 },
    }))
  })

  test('properties page loads with search filters', async ({ page }) => {
    await page.goto('/properties')
    await expect(page).toHaveURL('/properties')
    await expect(page.locator('.vpb-categories button')).toHaveCount(4)
    await expect(page.locator('.vpb-views button')).toHaveCount(2)
    await expect(page.locator('.vpb-toolbar .vpb-tabs').first().locator('button')).toHaveCount(3)
  })

  for (const [path, type, index] of [['/sale', 'Sale', 1], ['/buy', 'Sale', 1], ['/rent', 'Rent', 2]]) {
    test(path + ' opens the filtered listing page', async ({ page }) => {
      await page.goto(path)
      await expect(page).toHaveURL('/properties?listingType=' + type)
      const tabs = page.locator('.vpb-toolbar .vpb-tabs').first().locator('button')
      await expect(tabs.nth(index)).toHaveAttribute('aria-pressed', 'true')
    })
  }

  test('changing district updates the URL and the request', async ({ page }) => {
    await page.goto('/properties')
    await expect(page.locator('.vpb-toolbar')).toBeVisible()
    const mobile = await page.locator('.vpb-filter-trigger').isVisible()
    if (mobile) await page.locator('.vpb-filter-trigger').click()
    const select = page.locator(mobile ? '#mobile-district' : '#desktop-district')
    await expect(select).toBeVisible()
    const filtered = url => url.pathname.endsWith('/properties') && url.searchParams.get('district') === 'Beylikdüzü'
    const request = page.waitForRequest(req => filtered(new URL(req.url())))
    await select.selectOption('Beylikdüzü')
    if (mobile) await page.locator('dialog .vpb-action').click()
    await request
    await expect(page).toHaveURL(filtered)
  })
})
