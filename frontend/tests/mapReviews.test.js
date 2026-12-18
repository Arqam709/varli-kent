import assert from 'node:assert/strict'
import test from 'node:test'
import { reviewCards } from '../src/lib/mapReviews.js'
import { visitorCodes } from '../src/locales/publicCatalog.js'
import { reviewTranslations } from '../src/lib/reviewTranslations.js'

test('a translated excerpt always cites the same individually sourced review', () => {
  const originals = reviewCards([], 'tr')
  const links = originals.map(row => row.sourceUrl)
  assert.equal(originals.length, 12)
  assert.equal(new Set(links).size, 12)
  for (const lang of visitorCodes) {
    const cards = reviewCards([], lang)
    assert.deepEqual(cards.map(row => row.sourceUrl), links)
    cards.forEach((row, index) => {
      assert.match(row.sourceUrl, /^https:\/\/maps\.app\.goo\.gl\/[0-9a-zA-Z]{17}$/)
      assert.equal(row.name, originals[index].name)
      assert.equal(row.rating, originals[index].rating)
      assert.equal(row.textLanguage, lang)
      assert.ok(row.sourceLabel.includes('Google') && row.text.trim())
      if (lang !== 'tr') assert.equal(row.text, reviewTranslations[lang][row.sourceUrl.split('/').pop()])
    })
  }
})

test('a missing response stays empty, unapproved entries stay hidden and CMS text keeps its own source', () => {
  assert.deepEqual(reviewCards(null, 'tr'), [])
  assert.deepEqual(reviewCards(undefined, 'tr'), [])
  const cms = { _id:'cms', name:'Editor', text:'From the editor', rating:4, sourceUrl:'https://example.org' }
  const cards = reviewCards([null, {...cms, visible:false}, {text:' '}, cms], 'tr')
  assert.equal(cards.length, 13)
  assert.equal(cards.at(-1).text, cms.text)
  assert.equal(cards.at(-1).rating, 4)
  assert.equal(cards.at(-1).sourceUrl, undefined)
})

test('a full CMS review replaces the repeated excerpt in each language', () => {
  const original = reviewCards([], 'tr')[0]
  const entry = { _id: 'cms', name: 'Reviewer', text: original.text + ' More details.' }
  for (const lang of visitorCodes) {
    const result = reviewCards([entry], lang)
    assert.equal(result.length, 12)
    assert.equal(result.at(-1)._id, 'cms')
    assert.ok(result.every(row => row.sourceUrl !== original.sourceUrl))
  }
})
