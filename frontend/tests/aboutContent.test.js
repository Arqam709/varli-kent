import test from 'node:test'
import assert from 'node:assert/strict'
import { aboutChanges, aboutEditorFields, publicAboutContent } from '../src/lib/aboutContent.js'

const defaults = {
  heroHeading: 'Varlı Kent',
  stats: [{ value: '10+', label: 'Yıllık Deneyim' }],
  team: [{ name: 'Selin Kaya', role: 'Kıdemli Danışman' }],
}

test('About never advertises seed figures or people on startup or after a default response', () => {
  const initial = publicAboutContent(defaults, defaults)
  assert.deepEqual(initial.stats, [])
  assert.ok(!Object.hasOwn(initial, 'team'))
  const data = publicAboutContent({
    heroHeading: { en: 'About Varlikent', tr: 'Varlikent Hakkında', sourceLang: 'en' },
    stats: [{ value: '10+', label: { en: 'Years Experience' } }],
    team: [{ name: 'Selin Kaya', role: 'Senior Agent', avatar: '' }],
  }, defaults)
  assert.deepEqual(data.stats, [])
  assert.ok(!Object.hasOwn(data, 'team'))
  assert.equal(data.heroHeading, defaults.heroHeading)
})

test('About preserves edited panel content, respecting visibility and order without mutating records', () => {
  const heading = { tr: 'Biz kimiz?', en: 'About Varlikent', sourceLang: 'tr' }
  const one = { value: '10+', label: 'Proje', order: 1 }
  const two = { value: '7', label: 'Years Experience', order: 2 }
  const member = { name: 'Selin Kaya', role: 'Mimar' }
  const record = {
    heroHeading: heading,
    stats: [two, { value: '10+', label: 'Years Experience' }, one, null, { value: '', label: 'Test' }],
    team: [member, { ...member, visible: false }],
    contentBlocks: null,
  }
  const data = publicAboutContent(record, defaults)
  assert.deepEqual(data.stats, [one, two])
  assert.equal(record.stats[0], two)
  assert.ok(!Object.hasOwn(data, 'team'))
  assert.equal(record.team[0], member)
  assert.deepEqual(data.contentBlocks, [])
  assert.deepEqual(data.heroHeading, heading)
})


test('About saves only changed editor fields, leaving the old roster and translated content untouched', () => {
  const record = {
    heroHeading: { sourceLang: 'tr', tr: 'Ofis', en: 'Office' },
    team: [{ name: 'Existing Member' }], teamLabel: 'Staff', teamHeading: 'Team',
    stats: [{ value: '8', label: { sourceLang: 'tr', tr: 'Yıl', en: 'Years' } }],
    contentBlocks: [{ heading: { tr: 'Ofis', en: 'Office' }, paragraphs: [{ tr: 'Biz', en: 'Us' }] }],
  }
  const form = aboutEditorFields(record)
  for (const key of ['team', 'teamLabel', 'teamHeading']) assert.ok(!Object.hasOwn(form, key))
  assert.deepEqual(aboutChanges(form, form), {})
  const payload = aboutChanges(form, { ...form, heroHeading: 'Stüdyo', team: [] })
  assert.deepEqual(payload, { heroHeading: 'Stüdyo' })
  const saved = Object.assign({}, record, payload)
  assert.equal(saved.team, record.team)
  assert.equal(saved.contentBlocks, record.contentBlocks)
  const stats = [{ ...form.stats[0], value: '9' }]
  assert.deepEqual(aboutChanges(form, { ...form, stats }), { stats })
  assert.equal(stats[0].label, record.stats[0].label)
  assert.deepEqual(aboutChanges(form, { ...form, stats: [] }), { stats: [] })
})

test('empty or broken responses cannot open an editable blank About form', () => {
  for (const invalid of [null, {}, { stats: 'error' }, { contentBlocks: [null] }, { contentBlocks: [{ paragraphs: {} }] }]) {
    assert.throws(() => aboutEditorFields(invalid), /Invalid About/)
  }
})
