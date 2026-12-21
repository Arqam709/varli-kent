// F3: every public review is an admin-managed Review record. The homepage adds
// no hardcoded excerpts, so a review an admin hides can never reappear, and an
// admin can publish, edit, reorder or hide every review shown.
import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { reviewCards } from '../src/lib/mapReviews.js'
import { reviewTranslations } from '../src/lib/reviewTranslations.js'
import { visitorCodes } from '../src/locales/publicCatalog.js'

const hiddenText = 'Onlarla iç mimari konusunda çalıştım ve gerçekten çok etkilendim. Harika bir stil anlayışları var ve fikirlerinizi dikkatle dinliyorlar.'
const excerpt = {
  _id: 'a', name: 'Harsh', rating: 5, text: hiddenText, role: 'Google Haritalar’dan alıntı',
}

test('no published reviews means no review cards, in every visitor language', () => {
  for (const lang of visitorCodes) {
    assert.deepEqual(reviewCards([], lang), [])
    assert.deepEqual(reviewCards(null, lang), [])
    assert.deepEqual(reviewCards(undefined, lang), [])
  }
})

test('a review an admin hides never reappears, even when its text matches a former Maps excerpt', () => {
  for (const lang of visitorCodes) {
    const cards = reviewCards([{ ...excerpt, visible: false }], lang)
    assert.deepEqual(cards, [])
  }
})

test('published reviews keep the admin order, text and fields, and nothing else is added', () => {
  const cms = { _id: 'cms', name: 'Editor', text: 'From the editor', rating: 4, role: 'Client', title: 'Villa', avatar: '/a.jpg', sourceUrl: 'https://example.org' }
  const cards = reviewCards([null, { ...cms, _id: 'hidden', visible: false }, { text: ' ' }, cms, { _id: 'b', name: 'Second', text: 'Next' }], 'tr')
  assert.deepEqual(cards.map(c => c._id), ['cms', 'b'])
  assert.deepEqual(cards[0], { _id: 'cms', name: 'Editor', rating: 4, text: 'From the editor', role: 'Client', title: 'Villa', avatar: '/a.jpg' })
})

test('a published, attributed excerpt retains its position and individual source across languages', () => {
  const ordinary = { _id: 'z', text: 'Panel review', rating: 4, sourceUrl: 'https://example.org' }
  for (const lang of visitorCodes) {
    const cards = reviewCards([ordinary, { ...excerpt, visible: false }, excerpt], lang)
    assert.deepEqual(cards.map(c => c._id), ['z', 'a'])
    assert.equal(cards[0].sourceUrl, undefined)
    assert.equal(cards[1].sourceUrl, 'https://maps.app.goo.gl/sdaCSgGMHxRMvqB29')
    assert.match(cards[1].sourceLabel, /Google/)
    assert.equal(cards[1].textLanguage, lang)
    assert.equal(cards[1].text, lang === 'tr' ? hiddenText : reviewTranslations[lang].sdaCSgGMHxRMvqB29)
  }
  assert.deepEqual(reviewCards([excerpt], 'unknown'), reviewCards([excerpt], 'tr'))
})

test('edits to a Maps excerpt prevent an incorrect translation or source', () => {
  for (const edit of [{ role: 'Client' }, { role: undefined }, { name: 'Other' }, { rating: 4 }, { text: hiddenText + '!' }]) {
    const updated = { ...excerpt, ...edit, sourceUrl: 'https://example.org' }
    const [card] = reviewCards([updated], 'en')
    assert.equal(card.text, updated.text)
    assert.equal(card.sourceUrl, undefined)
    assert.equal(card.sourceLabel, undefined)
    assert.equal(card.textLanguage, undefined)
  }
})

test('the original Turkish review records and authors are not shipped in the bundle', async () => {
  assert.equal(reviewTranslations.tr, undefined)
  for (const file of ['mapReviews.js', 'reviewTranslations.js']) {
    const source = await readFile(new URL('../src/lib/' + file, import.meta.url), 'utf8')
    assert.ok(!source.includes(hiddenText) && !source.includes(excerpt.name))
  }
})
