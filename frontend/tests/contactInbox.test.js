import { test } from 'node:test'
import assert from 'node:assert/strict'
import { inboxLabels, readSubmissions } from '../src/lib/useContactInbox.js'
import { visitorCodes } from '../src/locales/publicCatalog.js'

test('only a successful, complete inbox response can represent zero leads', () => {
  assert.deepEqual(readSubmissions({ success: true, count: 0, submissions: [] }), [])
  for (const data of [null, '<html>', {}, { success: false, submissions: [] },
    { count: 2, submissions: [] }, { submissions: [null] }, { submissions: [{}] },
    { submissions: [{ _id: '1', status: 'New', message: {} }] }]) {
    assert.throws(() => readSubmissions(data), /Invalid contact response/)
  }
})

test('website, app and chat submissions keep their identifiers, canonical statuses and text', () => {
  const submissions = [
    { _id: 'w', source: 'website', status: 'New', message: 'Architecture\nBeylikdüzü' },
    { _id: 'm', source: 'mobile', status: 'Replied', message: 'Design' },
    { _id: 'a', source: 'ai_assistant', status: 'Archived', message: 'Rental' },
  ]
  assert.equal(readSubmissions({ success: true, count: 3, submissions }), submissions)
  assert.equal(readSubmissions({ submissions }), submissions)
})

test('contact recovery has a distinct translated label and retry action in each visitor language', () => {
  const labels = visitorCodes.map(inboxLabels)
  assert.equal(new Set(labels.map(([message]) => message)).size, visitorCodes.length)
  for (const [message, retry] of labels) assert.ok(message && retry)
  assert.equal(inboxLabels('unknown'), inboxLabels('en'))
})
