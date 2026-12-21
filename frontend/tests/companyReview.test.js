import test from 'node:test'
import assert from 'node:assert/strict'
import { companyStats, officeFacts, statementFields, publicAboutContent, setStatement } from '../src/lib/aboutContent.js'
import { pageFieldPreview } from '../src/lib/pageContentCatalogue.js'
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

const stats = [
  ['3+', 'YILLIK DENEYİM'], ['100+', 'LİSTELENEN MÜLK'],
  ['240+', 'MUTLU MÜŞTERİ'], ['10+', 'HİZMET VERİLEN BÖLGE'],
].map(([value, tr], order) => ({ value, order, label: { sourceLang: 'tr', tr, en: 'Translated label' } }))

test('the intact legacy record gets the same office facts on both pages and in the CMS preview', () => {
  const context = { about: { stats } }
  const captions = ['Properties Listed', 'Years Experience', 'Happy Clients', 'Districts Covered']
  for (const lang of visitorCodes) {
    const facts = officeFacts(context.about, lang)
    assert.deepEqual(companyStats(context.about, lang, translations[lang].aboutPage.stats), facts)
    assert.deepEqual(facts.map(m => m.count), [5, 2, 7, 1])
    for (const [i, metric] of facts.entries()) {
      assert.equal(metric.text, new Intl.NumberFormat(lang).format(metric.count))
      assert.ok(metric.label && metric.label !== 'Translated label')
      const key = 'statsLabel' + (i + 1)
      const field = { type: 'text', sourceLang: 'en', en: captions[i], verified: false }
      assert.equal(pageFieldPreview('home', key, lang, field, context).text, metric.label)
    }
  }
  const field = { type: 'text', sourceLang: 'tr', tr: 'Yeni hizmetler' }
  assert.equal(pageFieldPreview('home', 'statsLabel1', 'tr', field, context).text, field.tr)
  assert.equal(stats[0].value, '3+')
})

test('saving the four office facts preserves both pages in every language and respects later changes', () => {
  const saved = ['Ana hizmet', 'Öncelikli ilçe', 'Gün açığız', 'Proje ekibi'].map((tr, order) => ({
    value: ['5', '2', '7', '1'][order], order, label: { sourceLang: 'tr', tr },
  }))
  for (const lang of visitorCodes) {
    const expected = officeFacts({ stats }, lang)
    assert.deepEqual(officeFacts({ stats: saved }, lang), expected)
    assert.deepEqual(companyStats({ stats: saved }, lang, translations[lang].aboutPage.stats), expected)
  }
  for (const change of [{ label: 'Farklı başlık' }, { value: '6' }, { visible: false }, stats[0]]) {
    const updated = [{ ...saved[0], ...change }, ...saved.slice(1)]
    assert.deepEqual(officeFacts({ stats: updated }, 'tr'), [])
  }
})

test('deletion, hiding and editing a row never restore the office fallback', () => {
  const labels = translations.tr.aboutPage.stats
  for (const records of [[], stats.slice(0, 3), [{ ...stats[0], visible: false }, ...stats.slice(1)]]) {
    assert.deepEqual(companyStats({ stats: records }, 'tr', labels), [])
  }
  const edited = [{ ...stats[0], value: '12', label: 'Daire' }, ...stats.slice(1)]
  assert.deepEqual(officeFacts({ stats: edited }, 'tr'), [])
  assert.deepEqual(companyStats({ stats: edited }, 'tr', labels), [{ count: null, label: 'Daire', text: '12' }])
})

test('old office figures are omitted in every language without suppressing new rows or edits', () => {
  const changed = { ...stats[1], value: '105+' }
  const different = { value: '240+', label: 'Proje', order: 5 }
  assert.deepEqual(publicAboutContent({ stats }, defaults).stats, [])
  for (const lang of visitorCodes) {
    const labels = translations[lang].aboutPage.stats
    const updated = companyStats({ stats: [...stats, changed, different] }, lang, labels)
    assert.deepEqual(updated.map(({ label, count }) => [label, count]), [[labels[1], 105], ['Proje', 240]])
  }
})

test('nine localised company pages preserve custom stats and omit missing ones', () => {
  assert.equal(visitorCodes.length, 9)
  for (const lang of visitorCodes) {
    const copy = translations[lang].aboutPage
    assert.ok(copy.heroLabel.includes('Beylikdüzü') || lang === 'ar' || lang === 'ru' || lang === 'ur')
    assert.ok(statementFields([], lang).every(f => f.text && f.label))
    assert.deepEqual(companyStats(null, lang, copy.stats), [])
    const stats = [{ value: '250+', label: 'MUTLU MÜŞTERİ' }, { value: '97%', label: 'Other', visible: false }]
    const result = companyStats({ stats }, lang, copy.stats)
    assert.equal(result.length, 1)
    assert.equal(result[0].count, 250)
    assert.equal(result[0].label, copy.stats[2])
  }
})

test('the portfolio numbers use the CMS values and localized output in both views', () => {
  const stats = ['Teslim edilen iş', 'Memnuniyet oranı', 'Google değerlendirmesi', 'Ana hizmet'].map((tr, order) => ({
    label: { tr, sourceLang: 'tr' }, order, value: ['250+', '%97', '50+', '6'][order],
  }))
  const about = { stats }
  for (const lang of visitorCodes) {
    const items = officeFacts(about, lang)
    assert.deepEqual(items.map(m => m.count), [250, 97, 50, 6])
    assert.deepEqual(companyStats(about, lang, translations[lang].aboutPage.stats), items)
    assert.equal(items[1].percent, true)
    assert.equal(items[1].text, new Intl.NumberFormat(lang, { style: 'percent' }).format(0.97))
    assert.equal(items[2].text, new Intl.NumberFormat(lang).format(50) + '+')
    const old = { type: 'text', sourceLang: 'en', en: 'Properties Listed', verified: false }
    assert.equal(pageFieldPreview('home', 'statsLabel1', lang, old, { about }).text, items[0].label)
  }
  assert.deepEqual(officeFacts(about, 'tr').map(m => m.text), ['250+', '%97', '50+', '6'])
  stats[0].value = '275+'
  stats[1].value = '96%'
  assert.deepEqual(officeFacts(about, 'tr').map(m => m.text), ['275+', '%96', '50+', '6'])
  stats[1].value = '110%'
  assert.deepEqual(officeFacts(about, 'tr'), [])
  stats[1].value = '0%'
  stats[0].visible = false
  assert.deepEqual(officeFacts(about, 'tr'), [])
})
