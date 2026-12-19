// F3: every public review is an admin-managed Review record. The homepage adds
// no hardcoded excerpts, so a review an admin hides can never reappear, and an
// admin can publish, edit, reorder or hide every review shown.
import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { reviewCards } from '../src/lib/mapReviews.js'
import { visitorCodes } from '../src/locales/publicCatalog.js'

const hiddenText = 'Ev arama sürecimde çok yardımcı oldular. İsteklerimi dikkatle dinleyip tam istediğim gibi seçenekler sundular.'

test('no published reviews means no review cards, in every visitor language', () => {
  for (const lang of visitorCodes) {
    assert.deepEqual(reviewCards([], lang), [])
    assert.deepEqual(reviewCards(null, lang), [])
    assert.deepEqual(reviewCards(undefined, lang), [])
  }
})

test('a review an admin hides never reappears, even when its text matches a former Maps excerpt', () => {
  for (const lang of visitorCodes) {
    const cards = reviewCards([{ _id: 'a', name: 'Senanur B.', rating: 5, text: hiddenText, visible: false }], lang)
    assert.deepEqual(cards, [])
  }
})

test('published reviews keep the admin order, text and fields, and nothing else is added', () => {
  const cms = { _id: 'cms', name: 'Editor', text: 'From the editor', rating: 4, role: 'Client', title: 'Villa', avatar: '/a.jpg', sourceUrl: 'https://example.org' }
  const cards = reviewCards([null, { ...cms, _id: 'hidden', visible: false }, { text: ' ' }, cms, { _id: 'b', name: 'Second', text: 'Next' }], 'tr')
  assert.deepEqual(cards.map(c => c._id), ['cms', 'b'])
  assert.deepEqual(cards[0], { _id: 'cms', name: 'Editor', rating: 4, text: 'From the editor', role: 'Client', title: 'Villa', avatar: '/a.jpg' })
})

test('the curated Google Maps snapshot is not shipped in the bundle', async () => {
  const source = await readFile(new URL('../src/lib/mapReviews.js', import.meta.url), 'utf8')
  assert.doesNotMatch(source, /maps\.app\.goo\.gl|reviewTranslations|Senanur/)
})
