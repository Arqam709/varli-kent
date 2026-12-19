import assert from 'node:assert/strict'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { languageChunks } from '../scripts/languageChunks.mjs'
import catalog, { visitorCodes, visitorLanguages } from '../src/locales/publicCatalog.js'
import { TRANSLATION_STATUS_LANGUAGES } from '../src/lib/pageContentTranslationStatus.js'

const entry = fileURLToPath(new URL('../src/locales/publicCatalog.js', import.meta.url)).replaceAll('\\', '/')
const asModule = code => import('data:text/javascript;charset=utf-8,' + encodeURIComponent(code))

test('the initial bundle contains only Turkish and the common English fallback', async () => {
  const initial = await asModule(languageChunks.load(entry))
  assert.deepEqual(initial.visitorCodes, visitorCodes)
  assert.deepEqual(initial.visitorLanguages, visitorLanguages)
  assert.deepEqual(Object.keys(initial.default).sort(), ['en', 'tr'])
  assert.deepEqual(initial.default.tr, catalog.tr)
  assert.deepEqual(initial.default.en, catalog.en)
})

test('every additional visitor or CMS language loads the same resolved dictionary as the editor', async () => {
  const initial = await asModule(languageChunks.load(entry))
  for (const code of new Set([...visitorCodes, ...TRANSLATION_STATUS_LANGUAGES])) {
    if (Object.hasOwn(initial.default, code)) continue
    assert.equal(typeof initial.localeLoaders[code], 'function')
    const source = languageChunks.resolveId('virtual:vk-copy/' + code + '.js')
    const loaded = await asModule(languageChunks.load(source))
    assert.deepEqual(loaded.default, catalog[code], code)
  }
})
