import assert from 'node:assert/strict'
import test from 'node:test'
import { homeIntent, intentInterest } from '../src/lib/homeIntent.js'
import { serviceHighlights } from '../src/lib/homeHighlights.js'
import { homeExamples } from '../src/lib/homeExamples.js'
import translations from '../src/locales/translations.js'
import {
  FALLBACK_CONTACT_INTERESTS as base,
  CONTACT_INTEREST_LANGUAGES as languages,
} from '../src/lib/contactInterests.js'

const requests = {
  selling: 'Selling', buying: 'Buying', renting: 'Renting', valuation: 'Selling',
  architectural: 'Architecture', visualization: 'Interior Design',
  kitchen: 'Renovation', facade: 'Architecture',
}

test('every language has the same six service covers and the two property actions', () => {
  for (const language of languages) {
    const t = translations[language]
    const cards = serviceHighlights(t)
    assert.deepEqual(cards.map(card => card.intent), ['architectural', 'visualization', 'kitchen', 'valuation', 'renewal', 'facade'])
    assert.equal(new Set(cards.map(card => card.url)).size, 6)
    for (const [index, card] of cards.entries()) {
      assert.equal(card.tile, index)
      assert.equal(card.cover, index === 0 ? '/images/serviceCovers.webp' : '/images/' + card.intent + '.webp')
      assert.ok(card.title.trim() && card.detailText.trim())
    }
    for (const request of ['selling', 'buying']) {
      const action = t.highlights[request]
      assert.ok(action.title.trim() && action.desc.trim() && action.btn.trim())
    }
  }
})

test('each shortcut uses an existing server value and a complete localized draft', () => {
  for (const [request, value] of Object.entries(requests)) {
    const drafts = languages.map(language => homeIntent(language, request))
    assert.equal(new Set(drafts.map(draft => draft.message)).size, languages.length)
    for (const draft of drafts) {
      assert.ok(draft.subject.trim() && draft.message.trim())
      assert.doesNotMatch(draft.message, /…|\.\.\.|\{.*\}/)
      assert.equal(intentInterest(draft, base).value, value)
    }
    assert.deepEqual(homeIntent('unknown', request), homeIntent('en', request))
  }
})

test('property requests prefer a dedicated category, then real estate, then general', () => {
  const generic = { id: 'general', value: 'General' }
  const estate = { id: 'real_estate', value: 'Agent enquiry' }
  for (const key of ['selling', 'buying', 'renting', 'valuation']) {
    const intent = homeIntent('tr', key)
    const preferred = { id: intent.target, value: 'Custom property option' }
    assert.equal(intentInterest(intent, [generic, estate, preferred]), preferred)
    assert.equal(intentInterest(intent, [generic, estate, { ...preferred, enabled: false }]), estate)
    assert.equal(intentInterest(intent, [generic]), generic)
  }
})

test('disabled categories never send a quote to an unrelated department', () => {
  const unrelated = { id: 'troubleshoot', value: 'Help desk' }
  for (const request of Object.keys(requests)) {
    const intent = homeIntent('en', request)
    const disabled = { id: intent.target, value: 'Unavailable', enabled: false }
    assert.equal(intentInterest(intent, [unrelated, disabled]), undefined)
    assert.equal(intentInterest(intent, []), undefined)
    assert.equal(intentInterest(intent, [unrelated, disabled, { id: 'general', value: 'Other' }]).value, 'Other')
  }
})

test('the generic quote, renewal and existing service routes keep their own defaults', () => {
  for (const key of ['renewal', 'realestate', 'general', 'construction', 'architecture', 'interior_design', 'renovation', 'constructor', null]) {
    assert.equal(homeIntent('tr', key), null)
  }
})

test('example pages have distinct details and prepare messages for existing services', () => {
  for (const language of languages) {
    const { items } = homeExamples(language)
    assert.deepEqual(items.map(item => item.id), ['cafe','bath','villa','land','site','rental'])
    const expected = ['Interior Design', 'Renovation', 'Architecture', 'Construction', 'Construction', 'Renting']
    items.forEach((item, index) => {
      const intent = homeIntent(language, 'example:' + item.id)
      assert.equal(intentInterest(intent, base).value, expected[index])
      assert.equal(intent.subject, item.title)
      assert.ok(item.brief && item.approach && item.deliverable && intent.message)
      assert.equal(intent.message, item.message)
    })
    assert.equal(homeIntent(language, 'example:absent'), null)
  }
})
