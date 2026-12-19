import test from 'node:test'
import assert from 'node:assert/strict'
import { chromium, expect } from '@playwright/test'
import { createServer } from 'vite'

test('owner settings fail closed and only submit edits, preserving mobile controls', { timeout: 90000 }, async t => {
  const server = await createServer({
    logLevel: 'error',
    server: { host: '127.0.0.1', port: 0, hmr: false },
    define: { 'import.meta.env.VITE_API_URL': JSON.stringify('/api') },
  })
  t.after(() => server.close())
  await server.listen()
  const origin = 'http://127.0.0.1:' + server.httpServer.address().port
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: 'tr-TR' })
  const user = { _id: 'test-owner', name: 'Owner', role: 'owner', permissions: [] }
  await page.addInitScript(owner => {
    localStorage.setItem('varlikent_token', 'local-fixture')
    localStorage.setItem('varlikent_user', JSON.stringify(owner))
  }, user)
  const settings = {
    _id: 'office', email: 'old@example.com', phone: '', whatsapp: '', address: '',
    mapsUrl: '', instagram: '', linkedin: '', designGenerationsEnabled: true,
    showroomEnabled: { architecture: true, interior: true, renovation: true, construction: false },
  }
  let mode = 'offline'
  const writes = []
  await page.routeWebSocket('**/*', socket => socket.close())
  await page.route('**/*', route => {
    const request = route.request()
    const url = new URL(request.url())
    if (url.origin !== origin) return route.abort()
    if (url.pathname === '/api/auth/me') return route.fulfill({ json: { user } })
    if (url.pathname === '/api/settings') {
      if (request.method() === 'PUT') {
        writes.push(request.postDataJSON())
        Object.assign(settings, writes.at(-1))
      }
      if (mode === 'offline') return route.fulfill({ status: 503, json: { success: false } })
      if (mode === 'partial') return route.fulfill({ json: { success: true, settings: { _id: 'office' } } })
      return route.fulfill({ json: { success: true, settings } })
    }
    if (url.pathname.startsWith('/api/')) return route.fulfill({ json: {} })
    return route.continue()
  })

  await page.goto(origin + '/admin/settings')
  const retry = page.getByRole('button', { name: 'Tekrar dene' })
  const email = page.locator('input[type=email]')
  const save = page.locator('form button[type=submit]')
  await expect(retry).toBeVisible({ timeout: 20000 })
  await expect(save).toHaveCount(0)
  mode = 'partial'
  await Promise.all([page.waitForResponse('**/api/settings'), retry.click()])
  await expect(retry).toBeVisible()
  await expect(save).toHaveCount(0)
  mode = 'online'
  await retry.click()
  await expect(email).toHaveValue(settings.email)
  await expect(save).toBeDisabled()
  settings.designGenerationsEnabled = false // a concurrent change in the app
  await email.fill('new@example.com')
  await save.click()
  await expect.poll(() => writes.length).toBe(1)
  await expect(page.locator('form[aria-busy]')).toHaveAttribute('aria-busy', 'false')
  await expect(save).toBeDisabled()
  assert.deepEqual(writes, [{ email: 'new@example.com' }])
  assert.equal(settings.designGenerationsEnabled, false)
  await page.locator('form label').filter({ has: page.locator('input[type=checkbox]') }).first().click()
  await save.click()
  await expect.poll(() => writes.length).toBe(2)
  assert.deepEqual(writes[1], {
    showroomEnabled: { architecture: false, interior: true, renovation: true, construction: false },
  })

  await t.test('studio palettes require a successful read before saving or resetting', async () => {
    const mutations = []
    let result = 'offline'
    await page.route(origin + '/api/studio-palette/*', route => {
      const request = route.request()
      const pageKey = request.url().split('/').pop()
      if (request.method() !== 'GET') {
        mutations.push([request.method(), pageKey, request.postDataJSON()])
      }
      if (result === 'offline') return route.fulfill({ status: 503, json: { success: false } })
      if (result === 'missing') return route.fulfill({ json: { success: true } })
      const palette = result === 'new' ? null : {
        pageKey, materials: [{ name: 'Walnut', color: '#654321' }],
      }
      return route.fulfill({ json: { success: true, palette } })
    })
    await page.goto(origin + '/admin/studio-palette')
    const reset = page.getByRole('button', { name: 'Varsayılanlara Sıfırla' })
    const submit = page.getByRole('button', { name: 'Değişiklikleri Kaydet' })
    const material = page.getByRole('textbox', { name: 'Malzeme adı' }).first()
    await expect(retry).toBeVisible({ timeout: 20000 })
    await expect(reset).toBeDisabled()
    await expect(submit).toBeDisabled()
    await expect(material).toHaveCount(0)
    result = 'new'
    await retry.click()
    await expect(material).toHaveValue('Calacatta Marble')
    await expect(reset).toBeEnabled()
    result = 'missing'
    await page.getByRole('tab').last().click()
    await expect(retry).toBeVisible()
    await expect(reset).toBeDisabled()
    await expect(submit).toBeDisabled()
    await expect(material).toHaveCount(0)
    assert.deepEqual(mutations, [])
    result = 'saved'
    await retry.click()
    await expect(material).toHaveValue('Walnut')
    await material.fill('Oak')
    await submit.click()
    await expect.poll(() => mutations.length).toBe(1)
    assert.deepEqual(mutations[0].slice(0, 2), ['PUT', 'interior-design'])
    assert.equal(mutations[0][2].materials[0].name, 'Oak')
  })
})
