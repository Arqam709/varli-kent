import test from 'node:test'
import assert from 'node:assert/strict'
import { companyStats, statementFields, publicAboutContent, setStatement } from '../src/lib/aboutContent.js'
import { companyPeople } from '../src/lib/companyProfiles.js'
import { profileField } from '../src/lib/memberLinks.js'
import translations, { visitorCodes } from '../src/locales/publicCatalog.js'

const defaults = { stats: [], team: [] }

test('admin statement changes preserve normal content, ordering and translations', () => {
  const custom = { _id: '111111111111111111111111', order: 2, heading: 'Öykümüz', paragraphs: ['Tanıtım'], image: 'office.webp' }
  const first = setStatement([custom], 'horizon', 'Vizyon metni', 'tr')
  assert.equal(first[0], custom)
  assert.equal(first[1].order, 3)
  assert.match(first[1]._id, /^[a-f0-9]{24}$/)
  const saved = { ...first[1], paragraphs: [{ tr: 'Vizyon metni', en: 'Our plans', sourceLang: 'tr' }] }
  const after = setStatement([custom, saved], 'purpose', 'İşimiz', 'tr')
  const fields = statementFields(after, 'en')
  assert.equal(fields[0].text, 'Our plans')
  assert.equal(fields[0].source, 'Vizyon metni')
  assert.equal(after[1], saved)
  assert.equal(setStatement(after, 'horizon', 'Vizyon 2', 'tr')[1]._id, saved._id)
  assert.deepEqual(publicAboutContent({ contentBlocks: after }, defaults).contentBlocks, [custom])
  assert.deepEqual(setStatement(after, 'purpose', '', 'tr'), [custom, saved])
  assert.equal(setStatement(after, 'invalid', 'Bad input', 'tr'), after)
})

test('stored team titles and bios are shown as stored; no title is rewritten and no bio is invented', () => {
  const owner = { name: 'Deniz Arda Varlı', role: 'Owner' }
  assert.equal(profileField(owner, 'role', 'tr'), 'Owner')
  assert.equal(profileField(owner, 'bio', 'tr'), '')
  assert.equal(profileField({ ...owner, role: 'Yönetici' }, 'role', 'tr'), 'Yönetici')
  assert.equal(profileField({ ...owner, bio: 'Panel' }, 'bio', 'tr'), 'Panel')
  assert.equal(profileField({ name: 'Tuna Varlı', role: 'Architectural Consultant' }, 'role', 'tr'), 'Architectural Consultant')
  assert.equal(profileField({ name: 'Hasan Bakırtaş', role: 'Renovation' }, 'role', 'de'), 'Renovation')
  // The admin's explicit 'hide role' choice still hides the title.
  assert.equal(profileField({ name: 'Tuna Varlı', role: 'Varlı Kent' }, 'role', 'tr'), '')
})

test('old duplicate roster is omitted until an editor supplies a real portrait or custom heading', () => {
  const team = companyPeople('tr').map(({ name, role }) => ({ name, role, avatar: '' }))
  team[0].avatar = 'https://example.test/varlikent/eurlf9m4touodnwxkm3g.jpg'
  assert.deepEqual(publicAboutContent({ team }, defaults).team, [])
  assert.equal(publicAboutContent({ team, teamHeading: 'People' }, defaults).team[0].avatar, '')
  team[0].avatar = 'portrait.webp'
  assert.deepEqual(publicAboutContent({ team }, defaults).team, team)
})

test('nine localised company pages keep stats from the panel only', () => {
  assert.equal(visitorCodes.length, 9)
  for (const lang of visitorCodes) {
    const copy = translations[lang].aboutPage
    assert.ok(copy.heroLabel.includes('Beylikdüzü') || lang === 'ar' || lang === 'ru' || lang === 'ur')
    assert.ok(statementFields([], lang).every(f => f.text && f.label))
    assert.deepEqual(companyStats(null, lang, copy.stats), [])
    const stats = [{ value: '240+', label: 'MUTLU MÜŞTERİ' }, { value: '97%', label: 'Other', visible: false }]
    const result = companyStats({ stats }, lang, copy.stats)
    assert.equal(result.length, 1)
    assert.equal(result[0].count, 240)
    assert.equal(result[0].label, copy.stats[2])
  }
})
