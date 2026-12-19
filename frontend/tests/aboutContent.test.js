import test from 'node:test'
import assert from 'node:assert/strict'
import { publicAboutContent } from '../src/lib/aboutContent.js'

const defaults = {
  heroHeading: 'Varlı Kent',
  stats: [{ value: '10+', label: 'Yıllık Deneyim' }],
  team: [{ name: 'Selin Kaya', role: 'Kıdemli Danışman' }],
}

test('About never advertises seed figures or people on startup or after a default response', () => {
  const initial = publicAboutContent(defaults, defaults)
  assert.deepEqual(initial.stats, [])
  assert.deepEqual(initial.team, [])
  const data = publicAboutContent({
    heroHeading: { en: 'About Varlikent', tr: 'Varlikent Hakkında', sourceLang: 'en' },
    stats: [{ value: '10+', label: { en: 'Years Experience' } }],
    team: [{ name: 'Selin Kaya', role: 'Senior Agent', avatar: '' }],
  }, defaults)
  assert.deepEqual(data.stats, [])
  assert.deepEqual(data.team, [])
  // Stored About text is shown as stored, even when it is the former default.
  assert.deepEqual(data.heroHeading, { en: 'About Varlikent', tr: 'Varlikent Hakkında', sourceLang: 'en' })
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
  assert.deepEqual(data.team, [member])
  assert.deepEqual(data.contentBlocks, [])
  assert.deepEqual(data.heroHeading, heading)
})

test('empty stored About text uses the built-in default', () => {
  assert.equal(publicAboutContent({ ...defaults, heroHeading: '  ' }, defaults).heroHeading, defaults.heroHeading)
})

test('Admin → About shows each stored field as stored, never blanked as a former default', async () => {
  const { readFile } = await import('node:fs/promises')
  const admin = await readFile(new URL('../src/pages/AdminAbout.jsx', import.meta.url), 'utf8')
  assert.doesNotMatch(admin, /isAboutDefault/)
  assert.match(admin, /const editableField = key => form\[key\] \?\? ''/)
})
