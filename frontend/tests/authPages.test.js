import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { authPoster } from '../src/lib/authCopy.js'
import catalog, { visitorCodes } from '../src/locales/publicCatalog.js'

const source = file => readFileSync(new URL('../src/' + file, import.meta.url), 'utf8')
const login = source('pages/LoginPage.jsx')
const register = source('pages/RegisterPage.jsx')
const panel = source('lib/authPanel.jsx')

test('both account panels have translated labels and password controls in all public languages', () => {
  for (const code of visitorCodes) {
    const t = catalog[code]
    // Urdu has no account poster translation yet; the panel then uses its own
    // Urdu catalogue heading (AuthPanel's fallback), never English poster copy.
    if (code === 'ur') assert.equal(authPoster(code, true), undefined)
    for (const signedUp of code === 'ur' ? [] : [true, false]) {
      const [headline, description] = authPoster(code, signedUp)
      assert.ok(headline && description, code)
      assert.notEqual(headline, t.forgotPasswordPage.heroTitle)
    }
    for (const key of ['signInTitle', 'createTitle', 'signInSubtitle', 'createSubtitle', 'backToHome',
      'signInButton', 'createButton', 'continueWithGoogle', 'microsoft', 'joinTitle', 'joinText',
      'password', 'forgotPassword', 'confirmPassword', 'passwordMinPlaceholder']) {
      assert.ok(t.auth[key]?.trim(), code + '.' + key)
    }
    assert.ok(t.forgotPasswordPage.heroTitle && t.contactPage.emailPlaceholder, code)
    assert.ok(panel.includes(code + ': ['), code)
  }
})

test('credential fields distinguish existing and new passwords and visibility buttons never submit', () => {
  assert.match(login, /autoComplete="username"/)
  assert.match(login, /autoComplete="current-password"/)
  assert.equal((register.match(/autoComplete="new-password"/g) || []).length, 2)
  assert.match(panel, /type="button" aria-label=.*aria-controls=\{id\}/)
  assert.match(panel, /type=\{shown \? 'text' : 'password'\}/)
  for (const page of [login, register]) {
    assert.match(page, /onSubmit=\{handleSubmit\}/)
    assert.match(page, /noindex: true/)
    assert.equal((page.match(/type="submit"/g) || []).length, 1)
  }
})

test('existing email, Google, Microsoft and registration flows stay connected', () => {
  for (const call of ['login(email, password)', "api.post('/auth/google'", "api.post('/auth/microsoft'",
    'instance.loginRedirect(', 'instance.acquireTokenSilent(', 'navigate(from, { replace: true })']) {
    assert.ok(login.includes(call), call)
  }
  assert.ok(login.includes('to="/forgot-password"'))
  for (const check of ['password !== confirm', 'password.length < 6', 'register(name, email, password)']) {
    assert.ok(register.includes(check), check)
  }
})
