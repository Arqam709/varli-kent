import assert from 'node:assert/strict'
import test from 'node:test'
import { chosenFinish, interiorGallery, interiorMessage } from '../src/lib/interiorStudio.js'
import { enquiryCopy } from '../src/lib/enquiry.js'
import { homeIntent, intentInterest } from '../src/lib/homeIntent.js'
import t from '../src/locales/translations.js'

test('showroom preserves media order and untagged work while isolating broken records', () => {
  const general = { url: 'video.mp4' }
  const modern = { style: 'warm', url: 'image.webp' }
  const coastal = { style: 'coastal', url: 'beach.jpg' }
  const images = [general, null, modern, { url: 12 }, { url: '  ' }, { url: 'hidden', visible: false }, coastal]
  assert.deepEqual(interiorGallery(null), [])
  assert.deepEqual(interiorGallery(images), [general, modern, coastal])
  assert.deepEqual(interiorGallery(images, 'warm'), [general, modern])
  assert.deepEqual(interiorGallery(images, 'classic'), [general])
  assert.deepEqual(interiorGallery([modern], 'classic'), [])
})

test('finishes keep distinct names even with the same colour or late palette updates', () => {
  const samples = [{ label: 'Mat', color: '#aaaaaa' }, { label: 'Saten', color: '#aaaaaa' }]
  assert.equal(chosenFinish(samples, samples[1]), samples[1])
  assert.equal(chosenFinish(samples, { id: 'ivory' }, 1), samples[1])
  assert.equal(chosenFinish(samples.slice(0, 1), samples[1], 1), samples[0])
  const list = [{ id: 'oak' }, { id: 'walnut', label: 'Ceviz' }]
  assert.equal(chosenFinish(list, { id: 'walnut', label: 'Walnut' }), list[1])
})

test('localized studio draft omits hidden choices and stays plain, editable text', () => {
  for (const [language, { interiorPage: p }] of Object.entries(t)) {
    const greeting = enquiryCopy[language].message
    const style = p.styles.warm.label
    const draft = interiorMessage(p, greeting, style, 'A', 'B')
    assert.deepEqual(draft.split('\n'), [
      greeting, '', p.selections, style, p.wallLabel + ' · A', p.floorLabel + ' · B',
    ])
    assert.equal(interiorMessage(p, greeting, style), [greeting, '', p.selections, style].join('\n'))
    assert.ok(!interiorMessage(p, greeting, '', 'A', 'B').includes('undefined'))
  }
})

test('a disabled rental interest does not route a request to a purchase', () => {
  const items = [{ id: 'buying', value: 'Buying' }, { id: 'renting', value: 'Renting', enabled: false }]
  assert.equal(intentInterest(homeIntent('tr', 'renting'), items), undefined)
})
