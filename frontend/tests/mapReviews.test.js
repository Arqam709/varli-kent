import assert from 'node:assert/strict'
import test from 'node:test'
import { mapsReviewLabel, reviewCards } from '../src/lib/mapReviews.js'
import { visitorCodes } from '../src/locales/publicCatalog.js'
import { reviewTranslations } from '../src/lib/reviewTranslations.js'

const entry = {
  _id: 'approved', name: 'Deniz', rating: 4, text: 'Published comment', sourceUrl: 'https://example.org',
}
const excerpt = {
  _id: 'approved-quote', name: 'Senanur B.', rating: 5,
  text: 'Ev arama sürecimde çok yardımcı oldular. İsteklerimi dikkatle dinleyip tam istediğim gibi seçenekler sundular.',
}

test('an empty, failed or hidden review list never resurrects hard-coded quotes', () => {
  for (const lang of visitorCodes) {
    for (const records of [null, undefined, {}, [], [null, { ...excerpt, visible: false }, { text: ' ' }]]) {
      assert.deepEqual(reviewCards(records, lang), [])
    }
    assert.ok(mapsReviewLabel('https://maps.app.goo.gl/CbnDRky4DTZfEwh77', lang)?.includes('Google'))
    assert.ok(mapsReviewLabel('https://www.google.com/maps/search/?api=1', lang))
  }
  for (const link of [null, '', 'https://maps.google.com.test/', 'https://example.com/maps']) {
    assert.equal(mapsReviewLabel(link, 'tr'), '')
  }
})

test('only an exact, panel-published excerpt receives its source and translations in panel order', () => {
  for (const lang of visitorCodes) {
    const cards = reviewCards([entry, { ...entry, visible: false }, excerpt], lang)
    assert.deepEqual(cards.map(c => c._id), [entry._id, excerpt._id])
    assert.equal(cards[0].sourceUrl, undefined)
    assert.equal(cards[0].text, entry.text)
    const quote = cards[1]
    assert.equal(quote.sourceUrl, 'https://maps.app.goo.gl/VMLKXLVbg9MLqnV89')
    assert.ok(quote.sourceLabel.includes('Google'))
    assert.equal(quote.textLanguage, lang)
    assert.equal(quote.text, lang === 'tr' ? excerpt.text : reviewTranslations[lang].VMLKXLVbg9MLqnV89)
  }
})

test('editing a quote, author or rating never leaves a stale translation or source', () => {
  for (const edit of [{ text: excerpt.text + ' More details.' }, { name: 'Editor' }, { rating: 4 }]) {
    const approved = { ...excerpt, ...edit }
    const cards = reviewCards([approved], 'en')
    assert.equal(cards.length, 1)
    assert.equal(cards[0].text, approved.text)
    assert.equal(cards[0].rating, approved.rating)
    assert.equal(cards[0].sourceUrl, undefined)
  }
})
