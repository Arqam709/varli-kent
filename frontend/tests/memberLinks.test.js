import assert from 'node:assert/strict'
import test from 'node:test'
import { companyValues, companyPeople, memberInitials } from '../src/lib/companyProfiles.js'
import { linkedWorkId, projectImageLink, selectedProjects, profileField } from '../src/lib/memberLinks.js'
import { workProjects } from '../src/lib/workGallery.js'
import { teamWorkLabels } from '../src/locales/teamWork.js'

const photos = [
  { _id: 'a'.repeat(24), url: 'https://cdn.example/a.webp', title: 'Ev', service: 'interior' },
  { _id: 'b'.repeat(24), url: '/b.webp', title: 'Ev', service: 'interior' },
  { _id: 'c'.repeat(24), url: 'https://cdn.example/c.webp?size=1200', title: 'Ev', service: 'architecture' },
]
const projects = workProjects(photos, 'tr')
const links = projects.map(projectImageLink)

test('a team profile follows current gallery data and keeps the saved selection order', () => {
  assert.equal(links[0].split('#')[0], photos[0].url)
  assert.equal(linkedWorkId(links[0]), photos[0]._id)
  assert.equal(linkedWorkId(photos[1].url), '')
  assert.deepEqual(selectedProjects([links[1], photos[1].url, ...links], projects), [projects[1], projects[0]])
  const edited = workProjects([photos[1], { ...photos[0], url: '/updated.jpg' }], 'de')
  assert.deepEqual(selectedProjects(links, edited), [edited[0]])
  assert.deepEqual(selectedProjects(links, workProjects([{ ...photos[0], visible: false }], 'de')), [])
})

test('old image-only links still work and only compatible references can be created', () => {
  for (const url of ['//attacker.test/', 'javascript:evil()', 'https://test.example/' + 'a'.repeat(2025), '/video/example.mp4']) {
    assert.equal(projectImageLink(workProjects([{ ...photos[0], url }], 'tr')[0]), '')
  }
  assert.equal(linkedWorkId('/image.jpg#vk-project=broken'), '')
})

test('all eight languages supply the team presets and values', () => {
  for (const lang of ['tr','en','es','zh','ja','de','ar','ru']) {
    const people = companyPeople(lang)
    const { vision, mission, priorities } = companyValues(lang)
    assert.ok(vision && mission && priorities && vision !== mission)
    assert.equal(people.length, 7)
    assert.equal(people[1].name, 'Meryem Gamze Varlı')
    assert.equal(memberInitials(people[1].name), 'MV')
    assert.equal(people[4].name, 'Tuna Varlı')
    assert.equal(people[4].role, '')
    assert.ok(people.every(({name, role, bio}, i) => name && (i === 4 || (role && bio))))
  }
})

test('the public card fills missing preset languages without replacing an editor’s wording', () => {
  const person = companyPeople('tr')[1]
  assert.equal(profileField(person, 'bio', 'ja'), companyPeople('ja')[1].bio)
  assert.equal(profileField({ ...person, bio: 'Another bio' }, 'bio', 'ja'), 'Another bio')
  assert.equal(profileField({ ...person, bio: { sourceLang: 'tr', tr: person.bio, ja: '変更済み' } }, 'bio', 'ja'), '変更済み')
  assert.equal(profileField({ name: 'Tuna Varlı', role: 'Varlı Kent' }, 'role', 'ja'), '')
})

test('team document and error prompts are localised for all supported languages, plus legacy Urdu', () => {
  for (const lang of ['tr', 'en', 'es', 'zh', 'ja', 'de', 'ar', 'ru', 'ur']) {
    const labels = teamWorkLabels(lang)
    assert.match(labels.invalidFile, /\b10\b/)
    assert.ok(labels.loadError && labels.retry && labels.useSuggestion)
    if (lang !== 'en') assert.notEqual(labels.loadError, teamWorkLabels('en').loadError)
  }
})
