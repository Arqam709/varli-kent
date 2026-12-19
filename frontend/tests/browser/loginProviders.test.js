// The real /login route with its identity providers. Google's script is a
// local stub that behaves like the real one: initTokenClient throws without a
// client_id. No request leaves the machine.
// Run: node --test tests/browser/loginProviders.test.js
import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { chromium, expect } from '@playwright/test'
import { createServer } from 'vite'
import { readFile } from 'node:fs/promises'

const html = `<!doctype html><html><head></head><body><div id="root"></div>
<script type="module">
import React from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from '/src/contexts/LanguageContext.jsx';
import { AuthProvider } from '/src/contexts/AuthContext.jsx';
import ErrorBoundary from '/src/components/ErrorBoundary.jsx';
import LoginRoute from '/src/pages/LoginRoute.jsx';
import { ToastContainer } from 'react-toastify';
const e = React.createElement;
createRoot(document.getElementById('root')).render(e(MemoryRouter, { initialEntries: ['/login'] },
  e(LanguageProvider, null, e(AuthProvider, null, e(ToastContainer), e(ErrorBoundary, null, e(Routes, null,
    e(Route, { path: '/login', element: e(LoginRoute) }),
    e(Route, { path: '/', element: e('h1', null, 'Signed in fixture') }),
  ))))));
</script></body></html>`

const gsiStub = `window.google = { accounts: { oauth2: { initTokenClient(config) {
  if (!config.client_id) throw new Error('Missing required parameter client_id.');
  window.__googleClient = config.client_id;
  return { requestAccessToken() { window.__googleRequested = true } };
} } } };`

const servers = []
let browser
after(async () => { await browser?.close(); await Promise.all(servers.map(s => s.close())) })

async function open(t, googleClientId) {
  const server = await createServer({
    logLevel: 'error', server: { host: '127.0.0.1', port: 0 },
    define: {
      'import.meta.env.VITE_GOOGLE_CLIENT_ID': JSON.stringify(googleClientId),
      'import.meta.env.VITE_MICROSOFT_CLIENT_ID': JSON.stringify(''),
    },
    plugins: [{ name: 'login-fixture', enforce: 'pre', async load(id) {
      if (id.replaceAll('\\', '/').endsWith('/src/index.css')) {
        return (await readFile(id, 'utf8')).replace('@import "tailwindcss";', '@import "tailwindcss" source(none);\n@source ".";')
      }
    }, configureServer(vite) {
      vite.middlewares.use(async (req, res, next) => {
        if (!req.url.startsWith('/__login.html') || req.url.includes('html-proxy')) return next()
        res.setHeader('Content-Type', 'text/html')
        res.end(await vite.transformIndexHtml('/__login.html', html))
      })
    } }],
  })
  servers.push(server)
  await server.listen()
  const base = `http://127.0.0.1:${server.httpServer.address().port}`
  browser ??= await chromium.launch({ headless: true })
  const page = await browser.newPage()
  t.after(() => page.close())
  const requests = { google: 0, login: [] }
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', async route => {
    const url = new URL(route.request().url())
    if (url.origin === base) return route.continue()
    if (url.href.startsWith('https://accounts.google.com/gsi/client')) {
      requests.google += 1
      return route.fulfill({ contentType: 'text/javascript', body: gsiStub })
    }
    if (url.pathname === '/api/auth/login') {
      requests.login.push(route.request().postDataJSON())
      return route.fulfill({ json: { token: 'fixture-token', user: { _id: 'u1', name: 'Fixture Admin', role: 'owner', email: 'admin@example.test' } } })
    }
    if (url.pathname.startsWith('/api/')) return route.fulfill({ status: 401, json: { message: 'Not signed in' } })
    return route.abort()
  })
  await page.goto(base + '/__login.html')
  return { page, requests, errors }
}

test('without a Google client ID, /login renders and email sign-in still works', async t => {
  const { page, requests, errors } = await open(t, '')
  await expect(page.locator('#email')).toBeVisible()
  await expect(page.getByText('This page hit a snag')).toHaveCount(0)
  await page.locator('#email').fill('admin@example.test')
  await page.locator('#password').fill('correct horse battery')
  await page.locator('button[type="submit"]').click()
  await expect(page.getByRole('heading', { name: 'Signed in fixture' })).toBeVisible()
  assert.deepEqual(requests.login, [{ email: 'admin@example.test', password: 'correct horse battery' }])
  assert.equal(requests.google, 0, 'Google script is not loaded without a client ID')
  assert.deepEqual(errors.filter(m => /client_id/.test(m)), [])
})

test('without a Google client ID, the Google button explains instead of crashing', async t => {
  const { page } = await open(t, '')
  await page.getByRole('button', { name: /google/i }).click()
  await expect(page.getByRole('alert').filter({ hasText: /google/i })).toBeVisible()
  await expect(page.getByText('This page hit a snag')).toHaveCount(0)
})

test('with a Google client ID, the Google button starts Google sign-in', async t => {
  const { page, requests } = await open(t, 'fixture-google-client')
  await expect(page.locator('#email')).toBeVisible()
  await expect.poll(() => requests.google).toBe(1)
  await page.getByRole('button', { name: /google/i }).click()
  await expect.poll(() => page.evaluate(() => [window.__googleClient, window.__googleRequested]))
    .toEqual(['fixture-google-client', true])
})
