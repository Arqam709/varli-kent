import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import express from 'express'
import cors from 'cors'
import { browserOrigins, isAllowedOrigin } from '../config/origins.js'

const primary = 'https://www.example.com'
const preview = 'https://branch.example.com'
const config = value => browserOrigins({ FRONTEND_URL: primary, WEB_PREVIEW_ORIGIN: value })

test('preview access is off by default and never matches arbitrary preview sites', () => {
  assert.deepEqual(browserOrigins({}), { http: '*', preview: [] })
  for (const value of [undefined, '', primary, '*', 'null', 'http://branch.example.com',
    'https://*.example.com', preview + '/page', preview + '?x', 'https://user@branch.example.com', 'invalid']) {
    assert.deepEqual(config(value), { http: primary, preview: [] }, value)
  }
  assert.deepEqual(config(preview + '/'), { http: [primary, preview], preview: [preview] })
  assert.ok(isAllowedOrigin(undefined))
})

test('preview and main can read REST and complete preflight while native requests stay usable', async t => {
  const app = express()
  app.use(cors({ origin: config(preview).http, credentials: true }))
  app.get('/api/team', (_req, res) => res.json({ success: true, members: [] }))
  const server = app.listen(0, '127.0.0.1')
  t.after(() => server.close())
  await once(server, 'listening')
  const url = 'http://127.0.0.1:' + server.address().port + '/api/team'
  for (const origin of [preview,primary]) {
    for (const method of ['GET', 'OPTIONS']) {
      const response = await fetch(url, { method, headers: { Origin: origin, 'Access-Control-Request-Headers': 'Authorization' } })
      assert.equal(response.headers.get('access-control-allow-origin'), origin)
      assert.equal(response.headers.get('access-control-allow-credentials'), 'true')
      assert.match(response.headers.get('vary'), /Origin/i)
      assert.equal(response.status, method === 'OPTIONS' ? 204 : 200)
    }
  }
  for (const origin of [preview + '.invalid', 'https://other.example.com', 'http://localhost:5173']) {
    const res = await fetch(url, { headers: { Origin: origin } })
    assert.equal(res.headers.get('access-control-allow-origin'), null)
  }
  assert.equal((await fetch(url)).status, 200)
})
