import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { initialInterest, enquiryCopy, homeDefault } from '../src/lib/enquiry.js'
import { FALLBACK_CONTACT_INTERESTS as interests, CONTACT_INTEREST_LANGUAGES } from '../src/lib/contactInterests.js'

test('service links use active contact IDs and preserve server values', async () => {
  for (const [page, id, value] of [
    ['Architecture', 'architecture', 'Architecture'],
    ['InteriorDesign', 'interior_design', 'Interior Design'],
    ['Renovation', 'renovation', 'Renovation'],
    ['Construction', 'construction', 'Construction'],
  ]) {
    const source = await readFile(new URL('../src/pages/' + page + 'Page.jsx', import.meta.url), 'utf8')
    const links = [...source.matchAll(/to="\/contact\?interest=([a-z_]+)"/g)]
    if (page === 'Architecture') {
      assert.equal(links.length, 1)
      assert.match(source, /<HomeQuote requested="architecture" architectureMessage=\{draft\}/)
    } else {
      assert.equal(links.length, 2, page)
    }
    for (const [, key] of links) {
      assert.equal(key, id)
      assert.equal(initialInterest([...interests].reverse(), key), value)
    }
  }
})

test('homepage buttons open a dialog with the intended interest', async () => {
  const src = await readFile(new URL('../src/pages/HomePage.jsx', import.meta.url), 'utf8')
  const dialog = await readFile(new URL('../src/pages/HomeQuote.jsx', import.meta.url), 'utf8')
  assert.deepEqual([...src.matchAll(/(?:onQuote|setRequested)\('([a-z]+)'\)/g)].map(match => match[1]), ['general', 'renewal', 'general'])
  assert.ok(src.includes('setRequested(serviceInterest(key))'))
  assert.ok(src.includes('<HomeQuote requested={requested}'))
  assert.ok(dialog.includes("renewal ? 'construction'"))
  assert.ok(dialog.includes('interestType: selection.value'))
  assert.ok(dialog.includes("api.post('/contact', payload)"))
})

test('a disabled, missing or invalid interest never becomes a submitted option', () => {
  const filtered = interests.filter(item => item.id !== 'architecture')
  for (const requested of ['architecture', 'unlisted', null, '']) {
    assert.equal(initialInterest(filtered, requested), 'General')
  }
  assert.equal(initialInterest([{ id: 'custom', value: 'Special' }], 'general'), 'Special')
  assert.equal(initialInterest([], 'general'), '')
})

test('the new homepage copy is offered only as the default for unsaved fields', () => {
  const t = { constructionPage: { ctaPrimary: 'Teklif İste' } }
  assert.equal(homeDefault('heroHeading1', t, 'tr'), enquiryCopy.tr.heading[0])
  assert.equal(homeDefault('heroCtaPrimary', t, 'tr'), 'Teklif İste')
  assert.equal(homeDefault('trustBody', t, 'tr'), '')
  // Fields without new copy keep their catalogue default.
  assert.equal(homeDefault('servicesHeading', t, 'tr'), undefined)
})

test('quote and preview copy covers every supported language', () => {
  for (const lang of CONTACT_INTEREST_LANGUAGES) {
    const { heading, hint, message, clients, sample } = enquiryCopy[lang]
    assert.equal(heading.length, 3)
    assert.ok([...heading, hint, message, clients, sample].every(text => text.trim()))
  }
})
