import { test, expect } from '@playwright/test'

// Never deliver messages or contact external services from this suite.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('vk_privacy_ack', '1')
    localStorage.setItem('vk_lang', 'tr')
    localStorage.setItem('vk_lang_explicit', '1')
    sessionStorage.setItem('vk_loaded', '1')
  })
  await page.route('**/*', route => {
    const request = route.request()
    const url = new URL(request.url())
    if (request.method() !== 'GET') return route.abort()
    if (url.pathname.startsWith('/api/')) {
      const settings = { _id: 'office', whatsapp: '0532 111 22 44' }
      return route.fulfill({ json: {
        success: true, settings, properties: [], areas: [{ district: 'Beylikdüzü' }],
        interests: [], fields: {}, sections: {},
      } })
    }
    if (['localhost', '127.0.0.1'].includes(url.hostname)) return route.continue()
    return route.abort()
  })
})

test('service quote has a visible WhatsApp shortcut with the selected topic and no private fields', async ({ page }) => {
  await page.goto('/contact?interest=interior_design')
  const link = page.locator('.vk-contact-page a[href^="https://wa.me/"]')
  await expect(link).toHaveCount(1)
  await expect(link).toBeInViewport()
  await expect(link).toHaveAttribute('href', /^https:\/\/wa\.me\/905321112244\?text=/)
  const draft = async () => new URL(await link.getAttribute('href')).searchParams.get('text')
  expect(await draft()).toContain('İç Mimarlık')
  await page.locator('#contact-form input[name="name"]').fill('Private name')
  await page.locator('#contact-form textarea').fill('Private address')
  await page.locator('#interestType').selectOption('Renovation')
  expect(await draft()).toContain('Tadilat')
  expect(await draft()).not.toContain('Private')
})

test('unmatched property search keeps editable criteria and can be fully reset', async ({ page }) => {
  await page.goto('/properties?listingType=Rent&category=homes&district=Beylikd%C3%BCz%C3%BC&maxPrice=50000&rooms=3%2B1&token=Private')
  await page.locator('.vpb-empty .vpb-action').click()
  const draft = page.locator('dialog textarea')
  await expect(draft).toHaveValue(/Beylikdüzü/)
  await expect(draft).toHaveValue(/3\+1/)
  await expect(draft).not.toHaveValue(/Private/)
  await draft.fill('My own request')
  await expect(draft).toHaveValue('My own request')
  await page.keyboard.press('Escape')
  await page.locator('.vpb-empty .vpb-reset').click()
  await expect(page).not.toHaveURL(/[?&](category|rooms|district|maxPrice)=/)
  await expect(page.locator('.vpb-empty .vpb-action')).toHaveCount(0)
})

test('an invalid result offers retry and cannot look like an empty property list', async ({ page }) => {
  let attempts = 0
  await page.route(/\/api\/properties\?/, route => {
    attempts += 1
    return route.fulfill({ json: attempts === 1 ? { success: false } : { success: true, properties: [] } })
  })
  await page.goto('/properties?listingType=Sale')
  const retry = page.locator('.vpb-page [role="alert"] button')
  await expect(retry).toBeVisible()
  await expect(page.locator('.vpb-empty')).toHaveCount(0)
  await retry.click()
  await expect(page.locator('.vpb-empty')).toBeVisible()
  await expect(retry).toHaveCount(0)
  expect(attempts).toBe(2)
})
