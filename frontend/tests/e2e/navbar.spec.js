import { test, expect } from '@playwright/test'

const services = ['/architecture', '/interior-design', '/renovation', '/construction', '/properties', '/kentsel-donusum-kat-karsiligi']
const pages = ['/about', '/team', '/#references', '/contact']
const destinations = links => links.evaluateAll(nodes => nodes.map(node => node.getAttribute('href')))
const toggle = (page, id) => page.locator(`button[aria-controls="${id}"]`)

test.describe('Navbar', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await expect(page.locator('.vk-nav .vk-nav-logo')).toHaveAttribute('href', '/')
  })

  test('primary links and service links stay in the advertised order', async ({ page }) => {
    await expect(page.locator('.vk-nav-links > a, .vk-nav-links > .vk-contact-menu > a')).toHaveCount(pages.length)
    expect(await destinations(page.locator('.vk-nav-links > a, .vk-nav-links > .vk-contact-menu > a'))).toEqual(pages)
    const button = toggle(page, 'vk-nav-services')
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await button.click()
    const links = page.locator('#vk-nav-services a')
    await expect(links.last()).toBeVisible()
    expect(await destinations(links)).toEqual(services)
    await links.nth(4).click()
    await expect(page).toHaveURL(/\/properties$/)
    await expect(button).toHaveAttribute('aria-expanded', 'false')
  })

  test('keyboard navigation, dismissal and renewal navigation and homepage anchors work', async ({ page }) => {
    const button = toggle(page, 'vk-nav-services')
    await button.press('Enter')
    await page.keyboard.press('Tab')
    await expect(page.locator('#vk-nav-services a').first()).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(button).toBeFocused()
    await expect(page.locator('#vk-nav-services')).toBeHidden()
    await button.click()
    await page.locator('#vk-nav-services a[href="/kentsel-donusum-kat-karsiligi"]').click()
    await expect(page).toHaveURL(/\/kentsel-donusum-kat-karsiligi$/)
    await expect(page.locator('.vku-page h1')).toBeInViewport()
    await page.locator('.vk-nav-links > a[href="/#references"]').click()
    await expect(page).toHaveURL(/\/#references$/)
    await expect(page.locator('#references')).toBeInViewport()
  })

  test('the language menu offers all eight locales and switches direction', async ({ page }) => {
    const button = toggle(page, 'vk-nav-languages')
    await button.click()
    const labels = page.locator('#vk-nav-languages [lang]')
    expect(await labels.evaluateAll(nodes => nodes.map(n => n.lang).sort())).toEqual(['ar','de','en','es','ja','ru','tr','zh'])
    for (const language of ['ar', 'tr']) {
      if (language === 'tr') await button.click()
      await page.locator(`#vk-nav-languages [lang="${language}"]`).click()
      await expect(button).toHaveAttribute('aria-expanded', 'false')
      await expect(page.locator('html')).toHaveAttribute('lang', language)
      await expect(page.locator('html')).toHaveAttribute('dir', language === 'ar' ? 'rtl' : 'ltr')
    }
  })

  test('mobile keeps Services visible and provides the same links in the drawer', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await toggle(page, 'vk-nav-services').click()
    await expect(page.locator('#vk-nav-services a').last()).toBeVisible()
    const menu = toggle(page, 'vk-nav-drawer')
    await menu.click()
    const drawer = page.locator('#vk-nav-drawer')
    await expect(drawer).toBeVisible()
    expect(await drawer.locator('[lang]').evaluateAll(nodes => nodes.map(n => n.lang).sort())).toEqual(['ar','de','en','es','ja','ru','tr','zh'])
    await toggle(page, 'vk-drawer-services').click()
    expect(await destinations(drawer.locator('#vk-drawer-services a'))).toEqual(services)
    expect(await destinations(drawer.locator('nav > a, nav > .vk-contact-menu > a'))).toEqual(pages)
    await page.keyboard.press('Escape')
    await expect(drawer).toBeHidden()
    await expect(menu).toBeFocused()
    await menu.click()
    await drawer.locator('a[href="/team"]').click()
    await expect(drawer).toBeHidden()
    await expect(page).toHaveURL(/\/team$/)
  })
})
