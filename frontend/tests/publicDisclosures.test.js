import test from 'node:test'
import assert from 'node:assert/strict'
import catalog, { visitorCodes } from '../src/locales/publicCatalog.js'
import { businessIdentity } from '../src/lib/businessIdentity.js'
import { noticeCopy } from '../src/lib/noticeCopy.js'
import { adminListingGuidance } from '../src/pages/adminListingGuidance.js'

test('V16 keeps the company and the licensed agency distinct', () => {
  assert.equal(businessIdentity.responsible, 'Deniz Arda Varlı')
  assert.equal(businessIdentity.licenseName, 'Varlı Kent Gayrimenkul')
  assert.equal(businessIdentity.licenseNumber, '3417920')
  assert.match(businessIdentity.taxNumber, /^\d{10}$/)
  assert.notEqual(businessIdentity.licenseName, businessIdentity.title)
  assert.equal(catalog.tr.privacyBanner.accept, 'Anladım')
  assert.doesNotMatch(catalog.tr.privacyBanner.message, /kabul et|devam ederek/i)
})

for (const code of visitorCodes) {
  test('legal navigation and notices for ' + code, () => {
    const { documents, businessLabels, privacyBanner, privacyPolicy } = catalog[code]
    assert.deepEqual(documents.map(doc => doc.path), [
      '/privacy', '/privacy?section=kvkk', '/privacy?section=cookies',
      '/privacy?section=terms', '/privacy?section=company',
    ])
    assert.equal(documents[4].title, businessLabels.company)
    for (const key of Object.keys(businessIdentity)) assert.ok(businessLabels[key]?.trim(), key)
    assert.equal(privacyBanner.message, businessLabels.banner)
    assert.equal(privacyBanner.accept, businessLabels.dismiss)
    assert.ok(privacyPolicy.close)
    assert.ok(privacyPolicy.title)
    for (const doc of documents.slice(0, 4)) {
      assert.ok(doc.sections.length)
      for (const { heading, body } of doc.sections) assert.ok(heading?.trim() && body?.trim())
    }
    const notice = JSON.stringify(documents[1].sections)
    for (const key of [businessIdentity.title, businessIdentity.address, 'Gemini', 'OpenStreetMap', 'Resend', '5/2(ç)']) {
      assert.ok(notice.includes(key), key)
    }
    for (const key of ['account', 'property', 'renewal', 'chat']) assert.ok(noticeCopy[code]?.[key])
    assert.ok(adminListingGuidance[code].privacy)
  })
}
