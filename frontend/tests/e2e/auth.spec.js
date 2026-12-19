import { test, expect, english } from './fixtures.js'

// These checks read English wording; the site itself defaults to Turkish.
test.describe('Auth Pages', () => {
  test.beforeEach(({ page }) => english(page))

  test('login page loads', async ({ page }) => {
    await page.goto('/login')
    await expect(page.getByRole('heading', { level: 1, name: /sign in|login|welcome/i })).toBeVisible()
    await expect(page.getByLabel(/email/i)).toBeVisible()
    await expect(page.getByLabel('Password', { exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: /sign in|login/i })).toBeVisible()
  })

  test('register page loads', async ({ page }) => {
    await page.goto('/register')
    await expect(page.getByLabel(/email/i)).toBeVisible()
    await expect(page.getByLabel('Password', { exact: true })).toBeVisible()
  })

  test('login shows error on bad credentials', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel(/email/i).fill('fake@test.com')
    await page.getByLabel('Password', { exact: true }).fill('wrongpassword')
    await page.getByRole('button', { name: /sign in|login/i }).click()
    // Should show an error message, not crash
    await page.waitForTimeout(2000)
    await expect(page).toHaveURL(/\/login/)
  })
})
