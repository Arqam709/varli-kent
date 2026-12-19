import { test } from 'node:test'
import assert from 'node:assert/strict'
import es from '../src/locales/extraES.js'
import zh from '../src/locales/extraZH.js'
import ja from '../src/locales/extraJA.js'
import shared from '../src/locales/translations.js'
import catalog, { visitorCodes, visitorLanguages } from '../src/locales/publicCatalog.js'
import { homeExamples } from '../src/lib/homeExamples.js'
import { homeUI } from '../src/lib/homeUI.js'
import { homeIntent } from '../src/lib/homeIntent.js'
import { enquiryCopy } from '../src/lib/enquiry.js'
import { contactInterestLabel, FALLBACK_CONTACT_INTERESTS } from '../src/lib/contactInterests.js'

function compare(source, target, path) {
  if (Array.isArray(source)) {
    assert.ok(Array.isArray(target), path)
    assert.equal(target.length, source.length, path)
  }
  if (source && typeof source === 'object') {
    assert.ok(target && typeof target === 'object', path)
    for (const [key, item] of Object.entries(source)) compare(item, target[key], path + '.' + key)
    return
  }
  assert.equal(typeof target, typeof source, path)
  if (typeof source !== 'string') return
  assert.ok(target.trim() || !source.trim(), path)
  const parameters = text => (text.match(/\{[\w]+\}/g) || []).sort()
  assert.deepEqual(parameters(target), parameters(source), path)
}

test('Visitor menu keeps exactly the supported public languages, including Urdu', () => {
  assert.deepEqual([...visitorCodes].sort(), ['ar','de','en','es','ja','ru','tr','ur','zh'])
  assert.deepEqual(visitorLanguages.find(([code]) => code === 'ur'), ['ur', 'اردو'])
})

test('Urdu keeps its own About introduction rather than an English substitute', () => {
  assert.equal(catalog.ur.aboutPage.heroLabel, shared.ur.aboutPage.heroLabel)
  assert.equal(catalog.ur.aboutPage.heroSubtext, shared.ur.aboutPage.heroSubtext)
})

for (const code of ['es','zh','ja']) {
  test(code + ' preserves text, placeholders and UI data contracts', () => {
    // Check the raw copy as well so English fallbacks do not hide missing keys.
    compare(shared.en, ({ es, zh, ja })[code], code)
    compare(catalog.en, catalog[code], code)
    compare(homeExamples('en'), homeExamples(code), code + '.homeExamples')
    compare(homeUI('en'), homeUI(code), code + '.homeUI')
    compare(enquiryCopy.en, enquiryCopy[code], code + '.enquiry')
    for (const key of ['selling','buying','renting','valuation','architectural','visualization','kitchen','facade']) {
      const intent = homeIntent(code, key)
      assert.equal(intent.target, homeIntent('en', key).target)
      assert.notEqual(intent.message, homeIntent('en', key).message)
    }
    for (const entry of FALLBACK_CONTACT_INTERESTS) {
      assert.notEqual(contactInterestLabel(entry, code), entry.labels.en, entry.id)
      assert.equal(contactInterestLabel({ ...entry, labels: {en:'Custom'} }, code), 'Custom')
    }
  })
}
