// Batch 4: real layout and navigation behavior, with local API fixtures only.
// Run from frontend: node --test tests/browser/globalLayout.test.js
import test, { before, after } from 'node:test'
import assert from 'node:assert/strict'
import { chromium, expect } from '@playwright/test'
import { createServer } from 'vite'
import { mkdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { env } from 'node:process'
import translations from '../../src/locales/publicCatalog.js'

let server, browser, base
const screenshots = join(tmpdir(), 'varlikent-batch4-visuals')
const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><div id="root"></div>
<script type="module">
import React from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { LanguageProvider } from '/src/contexts/LanguageContext.jsx';
import { AuthProvider } from '/src/contexts/AuthContext.jsx';
import { ThemeProvider, useTheme } from '/src/contexts/ThemeContext.jsx';
import AdminLayout from '/src/components/AdminLayout.jsx';
import Navbar from '/src/components/Navbar.jsx';
import '/src/index.css';
const e = React.createElement;
function ThemeButton() {
  const { setTheme } = useTheme();
  return e('button', { onClick: () => setTheme('navy') }, 'Choose navy')
}
function Harness() {
  window.batch4Navigate = useNavigate();
  if (location.search.includes('blocked-palette')) return e(ThemeProvider, null, e(ThemeButton))
  return location.search.includes('admin')
    ? e(AdminLayout, null, e('div', {style: {height: 1800}}, 'Long admin content'))
    : e(React.Fragment, null, e(Navbar), e('div', {style: {height: 2200, background: 'var(--vk-section-dark)', paddingTop: 100, color: 'white'}}, 'Public page fixture'));
}
createRoot(document.getElementById('root')).render(e(MemoryRouter, null, e(LanguageProvider, null, e(AuthProvider, null, e(Harness)))));
</script></body></html>`

before(async () => {
  await mkdir(screenshots, { recursive: true })
  server = await createServer({
    logLevel: 'error', server: { host: '127.0.0.1', port: 0 },
    // Scan real production source only; exclude large unrelated public assets.
    plugins: [{ name: 'batch4-css-source', enforce: 'pre', async load(id) {
      const mutation = env.BATCH4_MUTATION
      if (mutation && /\/src\/components\/(Navbar|AdminLayout)\.jsx$/.test(id.replaceAll('\\', '/'))) {
        let source = await readFile(id, 'utf8')
        if (mutation === 'remove-admin-usage' && id.endsWith('AdminLayout.jsx')) source = source.replace('vk-scroll-gold min-h-0 flex-1 space-y-5', 'min-h-0 flex-1 space-y-5')
        if (id.endsWith('Navbar.jsx')) {
          if (mutation === 'remove-desktop-reset') source = source.replace('useEffect(() => { setOpen(false) }, [location.key])', '')
          if (mutation === 'remove-mobile-reset') source = source.replace('onClose={() => setMobileServicesOpen(false)}', '')
          if (mutation === 'drop-agent-portal') source = source.replaceAll('portal && (', "portal && portal.to !== '/agent/dashboard' && (")
        }
        return source
      }
      if (mutation === 'restore-fixed-accent' && id.endsWith('/navbar.css')) {
        return (await readFile(id, 'utf8')).replaceAll(/var\(--vk-action(?:, var\(--vk-green-brand\))?\)/g, '#4b6741')
      }
      if (!id.replaceAll('\\', '/').endsWith('/src/index.css')) return
      let css = await readFile(id, 'utf8')
      if (mutation === 'remove-scrollbar') css = css.replace(/\.vk-scroll-gold\s*\{[^}]+\}/g, '')
      if (mutation === 'global-scrollbar') css += '\n* { scrollbar-width: thin; }'
      return css.replace('@import "tailwindcss";', '@import "tailwindcss" source(none);\n@source ".";')
    } }, { name: 'batch4-harness', configureServer(vite) {
      vite.middlewares.use(async (req, res, next) => {
        if (!req.url.startsWith('/__batch4.html') || req.url.includes('html-proxy')) return next()
        try {
          res.setHeader('Content-Type', 'text/html')
          res.end(await vite.transformIndexHtml('/__batch4.html', html))
        } catch (error) { next(error) }
      })
    } }],
  })
  await server.listen()
  base = `http://127.0.0.1:${server.httpServer.address().port}`
  browser = await chromium.launch({ headless: true })
})
after(async () => { await browser?.close(); await server?.close() })

async function setup(t, { admin = false, role = 'owner', permissions = [], width = 1440, height = 900, language = 'en' } = {}) {
  const page = await browser.newPage({ viewport: { width, height } })
  t.after(() => page.close())
  const user = role ? { role, name: 'Batch Four Reviewer', permissions } : null
  await page.addInitScript(({ user, language }) => {
    // Explicit marker: these fixtures mean "the user chose this language", which
    // LanguageContext now requires for 'en' — a bare vk_lang='en' is treated as the
    // pre-Turkish build's auto-saved default and migrated. See LanguageContext.
    localStorage.setItem('vk_lang', language)
    localStorage.setItem('vk_lang_explicit', '1')
    if (user) {
      localStorage.setItem('varlikent_token', 'local-fixture')
      localStorage.setItem('varlikent_user', JSON.stringify(user))
    }
  }, { user, language })
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.pathname.includes('/api/')) return route.fulfill({ json: { success: true, user } })
    if (url.origin !== base) return route.abort()
    return route.continue()
  })
  await page.goto(`${base}/__batch4.html${admin ? '?admin' : ''}`)
  // A second navigation landmark exists inside the closed native drawer.
  await expect(admin ? page.locator('aside nav') : page.getByRole('navigation', {
    name: translations[language].accessibility.mainNavigation, exact: true,
  })).toBeVisible()
  if (user) await expect(admin ? page.getByText(user.name, { exact: true }).first() : page.getByRole('button', { name: /Batch/ })).toBeVisible()
  return page
}

async function checkScrollbar(locator) {
  await expect(locator).toHaveCSS('overflow-y', 'auto')
  await expect(locator).toHaveCSS('scrollbar-width', 'thin')
  assert.ok(await locator.evaluate(el => {
    const s = getComputedStyle(el)
    const probe = document.createElement('span')
    probe.style.color = 'var(--vk-scroll-gold)'
    el.append(probe)
    const gold = getComputedStyle(probe).color
    probe.remove()
    return s.scrollbarColor.startsWith(gold)
  }), 'scrollbar must use the active theme gold')
}

test('admin scrolling keeps all 16 destinations and the account footer reachable at short heights', async t => {
  const page = await setup(t, { admin: true, height: 420 })
  const nav = page.locator('aside nav')
  const expected = ['dashboard', 'properties', 'messages', 'user-chats', 'projects', 'about', 'page-content', 'team', 'reviews', 'showroom', 'partners', 'studio-palette', 'lead-routing', 'users', 'settings', 'activity']
  assert.deepEqual((await nav.locator('a').evaluateAll(els => els.map(el => el.getAttribute('href').split('/').pop()))).sort(), expected.sort())
  await checkScrollbar(nav)
  await checkScrollbar(page.locator('main'))
  const logout = page.locator('aside').getByRole('button', { name: 'Logout' })
  const before = await logout.boundingBox()
  assert.ok(before.y >= 0 && before.y + before.height <= 420)
  await nav.evaluate(el => { el.scrollTop = el.scrollHeight })
  assert.ok(await nav.evaluate(el => el.scrollTop > 0), 'sidebar actually scrolls')
  await expect(nav.locator('a[href="/admin/activity"]')).toBeInViewport()
  assert.deepEqual(await logout.boundingBox(), before, 'footer must not scroll with links')
  await page.locator('main').evaluate(el => { el.scrollTop = 700 })
  assert.ok(await page.locator('main').evaluate(el => el.scrollTop > 0))
  await page.screenshot({ path: join(screenshots, 'admin-short.png') })
  await page.setViewportSize({ width: 1440, height: 900 })
  await nav.evaluate(el => { el.scrollTop = 0 })
  await page.screenshot({ path: join(screenshots, 'admin-desktop.png') })
})

test('restricted admin keeps permission gates and omits empty groups', async t => {
  const page = await setup(t, { admin: true, role: 'admin', permissions: ['edit_listing', 'manage_team'] })
  const nav = page.locator('aside nav')
  assert.deepEqual(await nav.locator('a').evaluateAll(els => els.map(el => el.getAttribute('href'))),
    ['/admin/dashboard', '/admin/properties', '/admin/team'])
  await expect(nav.getByText('System', { exact: true })).toHaveCount(0)
  await page.evaluate(() => window.batch4Navigate('/admin/team'))
  await expect(nav.locator('a[href="/admin/team"]')).toHaveAttribute('aria-current', 'page')
})

test('desktop language panel closes on router navigation', async t => {
  const page = await setup(t)
  const toggle = page.getByRole('button', { name: 'Language · EN', exact: true })
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('#vk-nav-languages')).toBeVisible()
  await page.evaluate(() => window.batch4Navigate('/team'))
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('#vk-nav-languages')).toBeHidden()
})

test('mobile scroll, close, document unlock, and service disclosure reset survive navigation', async t => {
  const page = await setup(t, { width: 390, height: 600, role: null })
  const open = page.getByRole('button', { name: 'Open navigation menu' })
  const drawer = page.getByRole('dialog', { name: 'Navigation menu' })
  const html = page.locator('html')
  await open.click()
  await expect(drawer).toBeVisible()
  await expect(drawer).toHaveCSS('overflow-y', 'auto')
  await expect(drawer).toHaveCSS('overscroll-behavior-y', 'contain')
  // The drawer keeps the themed scrollbar the mobile menu had on main.
  await checkScrollbar(drawer)
  await expect(html).toHaveCSS('overflow', 'hidden')
  const toggle = drawer.locator('[aria-controls="vk-drawer-services"]')
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await expect(drawer.locator('a[href="/kentsel-donusum-kat-karsiligi"]')).toBeVisible()
  await drawer.locator('a[href="/team"]').click()
  await expect(drawer).toBeHidden()
  await expect(html).not.toHaveCSS('overflow', 'hidden')
  await open.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(drawer.locator('#vk-drawer-services')).toBeHidden()
  await drawer.evaluate(el => { el.scrollTop = el.scrollHeight })
  assert.ok(await drawer.evaluate(el => el.scrollTop > 0))
  await expect(drawer.locator('a[href="/register"]')).toBeInViewport()
  await expect.poll(() => drawer.boundingBox()).toMatchObject({ x: 0, width: 390 })
  await page.screenshot({ path: join(screenshots, 'navbar-mobile-open.png') })
  await drawer.getByRole('button', { name: 'Close menu' }).click()
  await expect(drawer).toBeHidden()
  await expect(html).not.toHaveCSS('overflow', 'hidden')
  await expect(open).toBeFocused()
  await open.click()
  await page.keyboard.press('Escape')
  await expect(drawer).toBeHidden()
  await expect(html).not.toHaveCSS('overflow', 'hidden')
  await page.screenshot({ path: join(screenshots, 'navbar-mobile-closed.png') })
})

test('navbar, text selection, page and nested scrollbars follow every theme', async t => {
  const page = await setup(t)
  await page.locator('[aria-controls="vk-nav-languages"]').click()
  const themes = ['default', 'forest', 'earth', 'navy', 'gold-white', 'sand-travertine', 'rosewood-blush', 'blush-ivory']
  const selected = page.getByRole('button', { name: 'Switch to EN', exact: true })
  await expect(selected).toHaveAttribute('aria-pressed', 'true')
  for (const theme of themes) {
    await page.evaluate(theme => document.documentElement.dataset.theme = theme, theme)
    const accent = await page.evaluate(() => {
      const el = document.createElement('span'); el.style.color = 'var(--vk-action)'; document.body.append(el)
      const color = getComputedStyle(el).color; el.remove(); return color
    })
    await expect(selected).toHaveCSS('background-color', accent)
    const values = await selected.evaluate(el => {
      const probe = document.createElement('span')
      probe.style.color = 'var(--vk-action)'
      document.body.append(probe)
      const accent = getComputedStyle(probe).color
      probe.style.color = 'var(--vk-scroll-gold)'
      const gold = getComputedStyle(probe).color
      probe.style.color = 'var(--vk-section-dark)'
      const track = getComputedStyle(probe).color
      probe.remove()
      const box = document.createElement('textarea')
      document.body.append(box)
      const nested = getComputedStyle(box).scrollbarColor
      box.remove()
      return {
        accent, selected: getComputedStyle(el).backgroundColor,
        selection: getComputedStyle(el, '::selection').backgroundColor,
        bodyScrollbar: getComputedStyle(document.body).scrollbarWidth,
        viewport: getComputedStyle(document.documentElement).scrollbarColor,
        nested, expected: gold + ' ' + track,
      }
    })
    assert.equal(values.selected, values.accent, theme + ' selected language')
    assert.equal(values.selection, values.accent, theme + ' selection')
    assert.equal(values.bodyScrollbar, 'auto', 'public body retains native scrollbar width')
    assert.equal(values.viewport, values.expected, theme + ' viewport scrollbar')
    assert.equal(values.nested, values.expected, theme + ' nested scrollbar')
  }
  await page.getByRole('button', { name: 'Batch', exact: false }).click()
  const nav = page.getByRole('navigation', { name: 'Main navigation', exact: true })
  const favourite = nav.locator('a[href="/favourites"]')
  await favourite.hover()
  await expect(favourite).toHaveCSS('background-color', 'rgba(255, 255, 255, 0.08)')
  await page.evaluate(() => window.batch4Navigate('/favourites'))
  await expect(nav).toHaveCSS('backdrop-filter', 'none')
  await expect.poll(() => nav.evaluate(el => {
    const color = getComputedStyle(el).backgroundColor
    return color.startsWith('rgba') ? parseFloat(color.split(',')[3]) : 1
  })).toBeGreaterThanOrEqual(.9)
  await page.screenshot({ path: join(screenshots, 'navbar-desktop.png') })
})

test('nine visitor languages remain selectable on desktop and mobile, including Arabic and Urdu RTL', async t => {
  const page = await setup(t, { role: null })
  let current = 'en'
  const expected = ['tr', 'en', 'de', 'ar', 'es', 'ru', 'zh', 'ja', 'ur']
  for (const width of [1440, 390]) {
    const desktop = width === 1440
    await page.setViewportSize({ width, height: 700 })
    if (!desktop) await page.getByRole('button', { name: translations[current].accessibility.openMenu }).click()
    const options = page.locator(desktop ? '#vk-nav-languages' : '.vk-drawer-languages')
    for (const code of expected) {
      const t = translations[current]
      if (desktop) {
        await page.getByRole('button', { name: t.nav.language + ' · ' + current.toUpperCase(), exact: true }).click()
      }
      await expect(options.getByRole('button')).toHaveCount(expected.length)
      const name = t.accessibility.switchLanguage.replace('{language}', code.toUpperCase())
      await options.getByRole('button', { name, exact: true }).click()
      await expect(page.locator('html')).toHaveAttribute('lang', code)
      await expect(page.locator('html')).toHaveAttribute('dir', ['ar', 'ur'].includes(code) ? 'rtl' : 'ltr')
      await expect(options.locator('button[aria-pressed=true] span')).toHaveAttribute('lang', code)
      if (desktop) await expect(options).toBeHidden()
      else await expect(options).toBeVisible()
      await expect.poll(() => page.evaluate(() => localStorage.getItem('vk_lang'))).toEqual(code)
      current = code
    }
  }
})

test('saved Urdu preferences retain RTL, Urdu stays selectable, and another language can be chosen', async t => {
  const page = await setup(t, { role: null, width: 390, height: 700, language: 'ur' })
  await expect(page.locator('html')).toHaveAttribute('lang', 'ur')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await page.getByRole('button', { name: translations.ur.accessibility.openMenu }).click()
  const drawer = page.getByRole('dialog')
  await expect.poll(() => drawer.boundingBox()).toMatchObject({ x: 0, width: 390 })
  await expect(drawer.locator('button[aria-pressed=true] span[lang="ur"]')).toHaveCount(1)
  await page.screenshot({ path: join(screenshots, 'navbar-urdu.png') })
  await drawer.getByRole('button', {
    name: translations.ur.accessibility.switchLanguage.replace('{language}', 'TR'), exact: true,
  }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr')
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
})

test('desktop and mobile keep admin, owner, agent and ordinary-user portal behavior', async t => {
  for (const role of ['owner', 'admin', 'agent', 'user']) {
    const page = await setup(t, { role })
    const target = role === 'agent' ? '/agent/dashboard' : role === 'user' ? null : '/admin/dashboard'
    await page.getByRole('button', { name: 'Batch', exact: false }).click()
    const nav = page.getByRole('navigation', { name: 'Main navigation', exact: true })
    await expect(nav.locator('a[href$="/dashboard"]')).toHaveCount(target ? 1 : 0)
    if (target) await expect(nav.locator(`a[href="${target}"]`)).toBeVisible()
    await expect(nav.locator('a[href="/favourites"]')).toBeVisible()
    await expect(nav.locator('a[href="/settings"]')).toBeVisible()
    await page.setViewportSize({ width: 390, height: 700 })
    await page.getByRole('button', { name: 'Open navigation menu' }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.locator('a[href$="/dashboard"]')).toHaveCount(target ? 1 : 0)
    if (target) await expect(dialog.locator(`a[href="${target}"]`)).toBeVisible()
    await expect(dialog.locator('a[href="/favourites"]')).toBeVisible()
    await expect(dialog.locator('a[href="/settings"]')).toBeVisible()
    await dialog.getByRole('button', { name: 'Sign Out', exact: false }).click()
    await expect(dialog).toBeHidden()
    await expect.poll(() => page.evaluate(() => localStorage.getItem('varlikent_token'))).toBeNull()
    await page.close()
  }
})

test('theme stays usable in memory if the browser rejects preference storage', async t => {
  const page = await setup(t, { role: null })
  await page.addInitScript(() => {
    for (const method of ['getItem', 'setItem']) {
      const original = Storage.prototype[method]
      Storage.prototype[method] = function (...args) {
        if (args[0] === 'vk_theme') throw new DOMException('Blocked', 'SecurityError')
        return original.apply(this, args)
      }
    }
  })
  await page.goto(base + '/__batch4.html?blocked-palette')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'default')
  await page.getByRole('button', { name: 'Choose navy' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'navy')
})
