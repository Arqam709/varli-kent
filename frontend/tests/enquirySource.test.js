import test from 'node:test'
import assert from 'node:assert/strict'
import { isGoogleAdLink, noteSource } from '../src/lib/enquirySource.js'

test('only paid Google links add the fixed visit hint, without copying user data or click IDs', () => {
  for (const url of ['?utm_source=Google&utm_medium=CPC&utm_campaign=should-not-appear', '?gclid=never-forward', '?gbraid=test', '?wbraid=test']) {
    assert.equal(noteSource('Mesaj', isGoogleAdLink(url)), 'Mesaj\n\n[Google Ads]')
  }
  for (const url of ['', '?utm_source=google', '?utm_source=google&utm_medium=organic', '?gclid=', '?utm_source=elsewhere&utm_medium=cpc']) {
    assert.equal(noteSource('Mesaj', isGoogleAdLink(url)), 'Mesaj')
  }
  assert.equal(noteSource(noteSource('Mesaj', true), true), 'Mesaj\n\n[Google Ads]')
})
