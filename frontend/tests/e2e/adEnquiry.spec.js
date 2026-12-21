import { test, expect } from './fixtures.js'

test('a tagged interior design arrival keeps the source through the quote link without copying IDs', async ({ page }) => {
  const submissions = []
  await page.route('**/api/contact', route => {
    if (route.request().method() === 'POST') submissions.push(route.request().postDataJSON())
    return route.fulfill({ status: 201, json: { success: true } })
  })
  await page.goto('/interior-design?utm_source=google&utm_medium=cpc&gclid=do-not-forward')
  await page.getByRole('button', { name: 'Anladım', exact: true }).click()
  await expect(page.locator('.vk-whatsapp-float')).toBeVisible()
  const href = await page.locator('.vk-whatsapp-float').getAttribute('href')
  expect(new URL(href).searchParams.get('text')).toContain('[Google Ads]')
  expect(href).not.toContain('do-not-forward')
  await page.locator('a[href="/contact?interest=interior_design"]').first().click()
  await expect(page.locator('#interestType')).toHaveValue('Interior Design')
  for (const [key, value] of Object.entries({ name: 'TEST', email: 'test@example.test', phone: '0000000000', message: 'Yerel kontrol' })) {
    await page.locator('#contact-form [name="' + key + '"]').fill(value)
  }
  await page.locator('#contact-form button[type=submit]').click()
  await expect(page.locator('#contact-form form')).toHaveCount(0)
  expect(submissions).toHaveLength(1)
  expect(submissions[0].message).toBe('Yerel kontrol\n\n[Google Ads]')
  expect(submissions[0].interestType).toBe('Interior Design')
  await page.goto('/interior-design')
  await expect(page.locator('.vk-whatsapp-float')).toBeVisible()
  expect(new URL(await page.locator('.vk-whatsapp-float').getAttribute('href')).searchParams.get('text')).not.toContain('[Google Ads]')
})
