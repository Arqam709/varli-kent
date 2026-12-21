import test from 'node:test'
import assert from 'node:assert/strict'
import { initialLanguage, normalizeLanguage } from '../src/lib/visitorLanguage.js'

function browser(values, languages = ['ja-JP'], language = 'es-MX') {
  return {
    navigator: { languages, language },
    localStorage: { getItem: key => values[key] ?? null },
  }
}

test('first visit matches the Turkish HTML in every browser locale', () => {
  for (const tag of ['ru-RU', 'zh-Hant-TW', 'zh-Hans', 'ja-JP', 'ar-SA', 'es-419', 'de-AT', 'en-US', 'tr-TR', 'ur-PK']) {
    assert.equal(initialLanguage(browser({}, [tag], tag)), 'tr')
  }
})

test('missing or partial browser data keeps the Turkish default', () => {
  assert.equal(initialLanguage(browser({}, [null, {}, 'en%%', 'fr-FR'], 'ar')), 'tr')
  assert.equal(initialLanguage({ navigator: { language: 'ru-RU' } }), 'tr')
  assert.equal(initialLanguage(null), 'tr')
  assert.equal(initialLanguage(), 'tr')
})

test('stored choices win, only unmarked legacy English resets once', () => {
  for (const code of ['tr', 'de', 'es', 'zh', 'ja', 'ru', 'ar', 'ur']) {
    assert.equal(initialLanguage(browser({ vk_lang: code })), code)
  }
  assert.equal(initialLanguage(browser({ vk_lang: 'en', vk_lang_explicit: '1' })), 'en')
  assert.equal(initialLanguage(browser({ vk_lang: 'en', vk_lang_default_migrated: '1' })), 'en')
  const legacy = browser({ vk_lang: 'en' })
  assert.equal(initialLanguage(legacy), 'tr')
  assert.equal(initialLanguage(legacy), 'tr')
  assert.equal(initialLanguage(browser({ vk_lang_default_migrated: '1' })), 'tr')
  for (const code of ['xx', 'EN', '', 'constructor', '[object Object]']) {
    assert.equal(initialLanguage(browser({ vk_lang: code })), 'tr')
    assert.equal(normalizeLanguage(code), 'tr')
  }
})

test('denied storage cannot cause a locale-based switch on first render', () => {
  const deny = () => { throw new Error('Storage blocked') }
  const device = { navigator: { languages: ['zh-Hant'] } }
  Object.defineProperty(device, 'localStorage', { get: deny })
  assert.equal(initialLanguage(device), 'tr')
  assert.equal(initialLanguage({ navigator: device.navigator, localStorage: { getItem: deny } }), 'tr')
  const navigator = { language: 'de-CH' }
  Object.defineProperty(navigator, 'languages', { get: deny })
  assert.equal(initialLanguage({ navigator }), 'tr')
  assert.equal(initialLanguage(Object.defineProperty({}, 'navigator', { get: deny })), 'tr')
})

test('explicit language preferences override the Turkish default on all nine locales', () => {
  for (const code of ['en', 'tr', 'de', 'es', 'zh', 'ja', 'ru', 'ar', 'ur']) {
    assert.equal(initialLanguage(browser({ vk_lang: code, vk_lang_explicit: '1' }, ['tr-TR'])), code)
  }
})
