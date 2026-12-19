import { test, expect } from './fixtures.js'

// Desktop shows the filter sidebar; phones open the same filters in a drawer.
async function filterPanel(page) {
  await expect(page.locator('.vpb-categories')).toBeVisible()
  const trigger = page.locator('.vpb-filter-trigger')
  if (await trigger.isVisible()) {
    await trigger.click()
    return page.locator('dialog.vpb-drawer')
  }
  return page.locator('aside')
}

test.describe('Properties Pages', () => {
  test('properties page loads with search filters', async ({ page }) => {
    await page.goto('/properties')
    await expect(page).toHaveURL('/properties')
    // Category tabs and the filter panel replace the old search bar.
    await expect(page.locator('.vpb-categories button')).toHaveCount(4)
    await expect((await filterPanel(page)).locator('select').first()).toBeVisible()
  })

  test('for sale page loads', async ({ page }) => {
    await page.goto('/sale')
    await expect(page).toHaveURL('/sale')
  })

  test('for rent page loads', async ({ page }) => {
    // The legacy route opens the listing page filtered to rentals.
    await page.goto('/rent')
    await expect(page).toHaveURL('/properties?listingType=Rent')
  })

  test('property search filters work', async ({ page }) => {
    await page.goto('/properties')
    // District dropdown should exist
    const selects = (await filterPanel(page)).locator('select')
    await expect(selects.first()).toBeVisible()
    // Change district filter
    await selects.first().selectOption({ index: 0 })
  })
})
