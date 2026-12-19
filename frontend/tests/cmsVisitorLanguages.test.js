// F1 — Spanish, Chinese and Japanese visitors and admin-edited CMS text.
//
// The backend stores and translates six languages (en, tr, ar, de, ru, ur).
// es/zh/ja exist only in the frontend catalogue, so a CMS field never has an
// es/zh/ja slot. The built-in es/zh/ja copy is a translation of the SHIPPED
// wording only. Once an editor has changed the wording, showing that built-in
// copy would hide the edit and present a translation of different text, so
// these visitors must see the stored text instead (English when stored,
// otherwise the source language).
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { resolveCmsField } from '../src/lib/pageContentResolve.js'
import { shippedWording } from '../src/lib/pageContentShipped.js'
import translations from '../src/locales/publicCatalog.js'
import { PAGE_CONTENT_REGISTRY } from '../src/lib/pageContentRegistry.js'

const read = path => readFile(new URL(path, import.meta.url), 'utf8')
const registryDefault = (page, key) => {
  const p = PAGE_CONTENT_REGISTRY[page]
  return [...p.hero.fields, ...p.sections.flatMap(s => s.fields)].find(f => f.key === key).default
}

const edited = {
  type: 'text', sourceLang: 'en',
  en: 'Winter offer: free site survey', tr: 'Kış kampanyası: ücretsiz keşif',
  de: 'Winterangebot', ar: 'عرض الشتاء', ru: 'Зимнее предложение', ur: 'موسم سرما کی پیشکش',
}

for (const language of ['es', 'zh', 'ja']) {
  test(`${language}: an admin edit is shown in its stored English, never replaced by built-in copy`, () => {
    const shipped = shippedWording('home', 'heroCtaPrimary')
    assert.equal(resolveCmsField(edited, language, `<built-in ${language}>`, shipped), 'Winter offer: free site survey')
  })

  test(`${language}: unchanged shipped wording still uses the genuine built-in translation`, () => {
    const seed = { type: 'text', sourceLang: 'en', en: registryDefault('home', 'heroCtaPrimary') + '\n', tr: 'x' }
    assert.equal(resolveCmsField(seed, language, `<built-in ${language}>`, shippedWording('home', 'heroCtaPrimary')), `<built-in ${language}>`)
  })
}

test('wording equal to the current English catalogue counts as shipped, not as an edit', () => {
  const english = translations.en.hero.ctaPrimary
  const field = { type: 'text', sourceLang: 'en', en: english }
  assert.equal(resolveCmsField(field, 'es', '<built-in es>', shippedWording('home', 'heroCtaPrimary')), '<built-in es>')
})

test('a Turkish-source edit falls back to its stored English translation, then to the Turkish source', () => {
  const shipped = shippedWording('contact', 'heroHeading')
  assert.equal(resolveCmsField({ type: 'text', sourceLang: 'tr', tr: 'Bize yazın', en: 'Write to us' }, 'ja', '<built-in ja>', shipped), 'Write to us')
  assert.equal(resolveCmsField({ type: 'text', sourceLang: 'tr', tr: 'Bize yazın' }, 'ja', '<built-in ja>', shipped), 'Bize yazın')
})

test('no stored field keeps the built-in copy for every visitor language', () => {
  for (const language of ['es', 'zh', 'ja', 'tr', 'en']) {
    assert.equal(resolveCmsField(undefined, language, '<built-in>', shippedWording('home', 'heroLabel')), '<built-in>')
  }
})

test('backend languages are unchanged: a stored translation wins, a missing one keeps the existing fallback', () => {
  const shipped = shippedWording('home', 'heroCtaPrimary')
  assert.equal(resolveCmsField(edited, 'de', '<built-in de>', shipped), 'Winterangebot')
  const noTurkish = { type: 'text', sourceLang: 'en', en: 'Winter offer' }
  assert.equal(resolveCmsField(noTurkish, 'tr', '<built-in tr>', shipped), '<built-in tr>')
})

test('shipped wording lists the registry seed and the English catalogue text for a field', () => {
  const shipped = shippedWording('home', 'heroCtaPrimary')
  assert.ok(shipped.includes(registryDefault('home', 'heroCtaPrimary')))
  assert.ok(shipped.includes(translations.en.hero.ctaPrimary))
  assert.deepEqual(shippedWording('nope', 'heroLabel'), [])
})

test('the public hook passes the shipped wording for every field it resolves', async () => {
  const hook = await read('../src/lib/usePageContent.js')
  assert.match(hook, /resolveCmsField\(fields\?\.\[key\], language, fallback, shippedWording\(pageKey, key\)\)/)
})

test('the Page Content editor tells admins how es/zh/ja visitors see edited text, in every admin language', async () => {
  const { visitorLanguageNote } = await import('../src/lib/pageContentShipped.js')
  for (const language of ['en', 'tr', 'ar']) {
    const note = visitorLanguageNote(language)
    assert.ok(typeof note === 'string' && note.length > 40, language)
  }
  assert.equal(visitorLanguageNote('xx'), visitorLanguageNote('en'))
  assert.match(visitorLanguageNote('en'), /Spanish.*Chinese.*Japanese/)
  const editor = await read('../src/pages/AdminPageContent.jsx')
  assert.match(editor, /data-testid="visitor-language-note"[^>]*>\{visitorLanguageNote\(language\)\}/)
})
