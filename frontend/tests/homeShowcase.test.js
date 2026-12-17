import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { homeContacts, isListingPlatform, loadGalleries, projectInfo } from '../src/lib/homeShowcase.js'
import { homeUI, serviceInterest } from '../src/lib/homeUI.js'
import translations from '../src/locales/translations.js'

const signal = () => new AbortController().signal

test('an entry from each enabled service comes first, followed by distinct extra work', async () => {
  const get = async path => {
    if (path.startsWith('/page-content/')) return { data: { sections: {} } }
    return { data: { images: [{ url: path }, { url: 'shared' }, { url: null }, { url: 'private', visible: false }] } }
  }
  const list = await loadGalleries(get, {}, signal())
  assert.deepEqual(list.map(item => item.url),
    ['/showroom/architecture', '/showroom/interior', '/showroom/renovation', '/showroom/construction', 'shared'])
  assert.equal(list[1].service, 'interior')
})

test('never fetch disabled or hidden galleries, and isolate unavailable ones', async () => {
  const called = []
  const get = async path => {
    called.push(path)
    if (path === '/page-content/interior-design') return { data: { sections: { showroom: false } } }
    if (path === '/page-content/renovation') throw new Error('offline')
    if (path === '/showroom/architecture') return { data: { images: [{ url: 'floor-plan' }] } }
    return { data: { sections: {} } }
  }
  assert.deepEqual(await loadGalleries(get, null, signal()), [])
  assert.deepEqual(await loadGalleries(get, { construction: false }, signal()), [{ url: 'floor-plan', service: 'architecture' }])
  assert.deepEqual(called.filter(url => url.startsWith('/showroom')), ['/showroom/architecture'])
  assert.ok(!called.includes('/page-content/construction'))
})

test('leaving the homepage cancels work before gallery requests', async () => {
  const controller = new AbortController()
  const get = async () => {
    controller.abort()
    return { data: { sections: {}, images: [{ url: 'x' }] } }
  }
  assert.deepEqual(await loadGalleries(get, {}, controller.signal), [])
})

test('cards respect localised copy, captions, legacy data and video', () => {
  const card = projectInfo({ title: { tr: 'Cephe', en: 'Facade' }, caption: '3D', detailText: { tr: 'Konut' }, url: 'test.MP4?v=1' }, 'tr', '')
  assert.deepEqual(card, { title: 'Cephe', caption: '3D', detail: 'Konut', video: true })
  assert.equal(projectInfo({ caption: 'Salon' }, 'tr', 'A').title, 'Salon')
  assert.equal(projectInfo({}, 'tr', 'Mimarlık').title, 'Mimarlık')
})

test('listing platforms stay separate from references', () => {
  for (const name of ['Sahibinden', 'Hepsi Emlak', 'EmlakJet']) assert.ok(isListingPlatform({ name }))
  assert.equal(isListingPlatform({ name: 'Örnek Yapı' }), false)
})

test('only use the configured office details', () => {
  assert.deepEqual(homeContacts({}), {})
  const demo = homeContacts({ _id: 'site', phone: '+90 530 123 4567', whatsapp: '905301234567', mapsUrl: 'https://maps.google.com/?q=Levent+Besiktas+Istanbul' })
  assert.deepEqual(demo, { tel: null, wa: null, map: null })
  const live = homeContacts({ _id: 'site', phone: '+90 533 166 49 10', whatsapp: '905331664910', mapsUrl: 'https://maps.google.com/office' })
  assert.equal(live.tel, 'tel:+905331664910')
  assert.equal(live.wa, 'https://wa.me/905331664910')
  assert.equal(live.map, 'https://maps.google.com/office')
  const local = homeContacts({ _id: 'site', phone: '0533 166 49 10', whatsapp: '5331664910' })
  assert.equal(local.tel, live.tel)
  assert.equal(local.wa, live.wa)
  assert.equal(homeContacts({ _id: 'site', phone: '0530 123 4567' }).tel, null)
})

test('home introduces the team and proof before services, projects and properties', async () => {
  const src = await readFile(new URL('../src/pages/HomePage.jsx', import.meta.url), 'utf8')
  const parts = ['<PinnedHero ', "bg('stats')", 'id="studio"', 'id="references"', 'id="reviews"', 'id="services"', 'id="renewal"', 'id="projects"', 'id="process"', 'id="listings"', '<FeaturedCarousel', 'id="quote"']
  const at = parts.map(part => src.indexOf(part))
  assert.ok(at.every((index, i) => index >= 0 && (!i || index > at[i-1])))
  assert.doesNotMatch(src, /t\.testimonials\.items/)
  for (const lang of Object.keys(translations)) {
    const extra = translations[lang].homeExtras
    for (const key of ['renewalHeading','renewalBody','renewalCta','less','platforms']) assert.ok(extra[key].trim())
  }
})

test('all six languages cover the new menu, quote form and years label', () => {
  for (const lang of Object.keys(translations)) {
    const ui = homeUI(lang)
    for (const key of ['about','references','referenceRequest','renewal','renewalMessage','realEstateMessage','years','quote','close']) {
      assert.ok(ui[key]?.trim(), lang + '.' + key)
    }
  }
  assert.equal(serviceInterest('interior'), 'interior_design')
  assert.equal(serviceInterest('architecture'), 'architecture')
})

test('new footer keeps account and privacy links, and uses configured contacts', async () => {
  const footer = await readFile(new URL('../src/components/Footer.jsx', import.meta.url), 'utf8')
  for (const path of ['/#renewal', '/#references', '/privacy', '/favourites', '/team', '/contact']) assert.ok(footer.includes(path))
  assert.ok(footer.includes('homeContacts(settings)'))
  assert.doesNotMatch(footer, /530 123 4567|905301234567/)
})
