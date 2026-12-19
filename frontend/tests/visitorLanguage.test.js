import test from 'node:test'
import assert from 'node:assert/strict'
import { initialLanguage, normalizeLanguage } from '../src/lib/visitorLanguage.js'

function browser(values, languages = ['ja-JP'], language = 'es-MX') {
  return {
    navigator: { languages, language },
    localStorage: { getItem: key => values[key] ?? null },
  }
}

test('first visit matches browser region and script tags in preference order', () => {
  for (const [tag, expected] of [
    ['ru-RU', 'ru'], ['zh-Hant-TW', 'zh'], ['zh-Hans', 'zh'], ['ja-JP', 'ja'],
    ['AR-sa', 'ar'], ['es-419', 'es'], ['de-AT', 'de'], ['en-US', 'en'], ['tr-TR', 'tr'],
  ]) {
    assert.equal(initialLanguage(browser({}, [null, {}, 'en%%', 'fr-FR', tag, 'tr'])), expected)
  }
})

test('navigator.language follows navigator.languages and missing locales fall back to Turkish', () => {
  assert.equal(initialLanguage(browser({}, ['it-IT', 'es-ES'], 'zh-Hant')), 'es')
  assert.equal(initialLanguage(browser({}, ['it-IT'], 'zh-Hant')), 'zh')
  assert.equal(initialLanguage(browser({}, [], 'ar')), 'ar')
  assert.equal(initialLanguage(browser({}, ['it-IT'], 'fr-FR')), 'tr')
  assert.equal(initialLanguage({ navigator: { language: 'ru-RU' } }), 'ru')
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
  assert.equal(initialLanguage(browser({ vk_lang_default_migrated: '1' })), 'ja')
  for (const code of ['xx', 'EN', '', 'constructor', '[object Object]']) {
    assert.equal(initialLanguage(browser({ vk_lang: code })), 'tr')
    assert.equal(normalizeLanguage(code), 'tr')
  }
})

test('denied browser APIs never break rendering or suppress the next available source', () => {
  const deny = () => { throw new Error('Storage blocked') }
  const device = { navigator: { languages: ['zh-Hant'] } }
  Object.defineProperty(device, 'localStorage', { get: deny })
  assert.equal(initialLanguage(device), 'zh')
  assert.equal(initialLanguage({ navigator: device.navigator, localStorage: { getItem: deny } }), 'zh')
  const navigator = { language: 'de-CH' }
  Object.defineProperty(navigator, 'languages', { get: deny })
  assert.equal(initialLanguage({ navigator }), 'de')
  assert.equal(initialLanguage(Object.defineProperty({}, 'navigator', { get: deny })), 'tr')
})

test('an Urdu browser preference selects Urdu on a first visit', () => {
  const browser = { navigator: { languages: ['ur-PK', 'en-US'] }, localStorage: { getItem: () => null } }
  assert.equal(initialLanguage(browser), 'ur')
})
