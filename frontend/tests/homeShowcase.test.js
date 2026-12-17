import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { homeContacts, isListingPlatform, loadGalleries, projectInfo } from '../src/lib/homeShowcase.js'
import { homeUI, serviceInterest } from '../src/lib/homeUI.js'
import { installHomeMotion } from '../src/lib/homeMotion.js'
import { connectRail, visibleEntries } from '../src/lib/homeRail.js'
import translations from '../src/locales/translations.js'

const signal = () => new AbortController().signal

test('studio counters run on entry, respect reduced motion and release observers', t => {
  const numbers = [
    { dataset: { count: '200' }, textContent: '200+' },
    { dataset: { count: '97', percent: 'true' }, textContent: '%97' },
  ]
  const targets = numbers.map(number => ({
    classList: { add() {}, remove() {}, contains: () => false },
    querySelector: () => number,
  }))
  let entered, changed, id = 0
  const observed = new Set()
  const frames = new Map()
  const preference = {
    matches: false,
    addEventListener(_, listener) { changed = listener },
    removeEventListener(_, listener) { if (changed === listener) changed = null },
  }
  const fake = {
    window: { matchMedia: () => preference },
    IntersectionObserver: class {
      constructor(cb) { entered = cb }
      observe(el) { observed.add(el) }
      unobserve(el) { observed.delete(el) }
      disconnect() { observed.clear() }
    },
    requestAnimationFrame(fn) { frames.set(++id, fn); return id },
    cancelAnimationFrame(key) { frames.delete(key) },
  }
  for (const [key, value] of Object.entries(fake)) {
    const old = Object.getOwnPropertyDescriptor(globalThis, key)
    t.after(() => old ? Object.defineProperty(globalThis, key, old) : delete globalThis[key])
    Object.defineProperty(globalThis, key, { configurable: true, value })
  }
  const stop = installHomeMotion({ lang: 'tr', querySelectorAll: () => targets })
  assert.equal(observed.size, 2)
  entered([{ target: targets[0], isIntersecting: false }])
  assert.equal(numbers[0].textContent, '200+')
  entered(targets.map(target => ({ target, isIntersecting: true })))
  assert.equal(observed.size, 0)
  assert.deepEqual(numbers.map(n => n.textContent), ['0+', '%0'])
  const tick = (key, delay) => {
    const fn = frames.get(key)
    frames.delete(key)
    fn(performance.now() + delay)
  }
  tick(1, 500)
  const partial = Number.parseInt(numbers[0].textContent, 10)
  assert.ok(partial > 0 && partial < 200)
  tick(3, 1500)
  assert.equal(numbers[0].textContent, '200+')
  preference.matches = true
  changed()
  assert.equal(numbers[1].textContent, '%97')
  assert.equal(frames.size, 0)
  stop()
  assert.equal(changed, null)
})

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

test('listing platforms can be labelled separately from project references', () => {
  for (const name of ['Sahibinden', 'Hepsi Emlak', 'EmlakJet']) assert.ok(isListingPlatform({ name }))
  assert.equal(isListingPlatform({ name: 'Örnek Yapı' }), false)
})

test('the Gürpınar office is reachable even before the CMS loads or when demo details are returned', () => {
  const office = homeContacts({})
  assert.equal(office.phone, '+90 533 166 49 10')
  assert.equal(office.tel, 'tel:+905331664910')
  assert.equal(office.wa, 'https://wa.me/905331664910')
  assert.equal(office.email, 'info@varlikent.com')
  assert.match(office.address, /Gürpınar/)
  assert.equal(office.map, null)
  assert.deepEqual(office.hours, { weekdays: '09:00 – 19:00', saturday: '10:00 – 18:00', sunday: '10:00 – 18:00' })
  for (const number of ['+90 530 123 4567', '905301234567', '0530 123 45 67', '5301234567', '+90 (0) 530 123 4567', 'invalid']) {
    assert.deepEqual(homeContacts({
      _id: 'site', phone: number, whatsapp: number, address: 'Nispetiye Cd. No:12, Levent',
      mapsUrl: 'https://maps.google.com/?q=Levent+Besiktas+Istanbul',
    }), office)
  }
})

test('valid saved office details win, independently per channel', () => {
  const live = homeContacts({ _id: 'site', phone: '+90 533 166 49 10', whatsapp: '905331664910', mapsUrl: 'https://maps.google.com/office' })
  assert.equal(live.tel, 'tel:+905331664910')
  assert.equal(live.wa, 'https://wa.me/905331664910')
  assert.equal(live.map, 'https://maps.google.com/office')
  const local = homeContacts({ _id: 'site', phone: '0533 166 49 10', whatsapp: '5331664910' })
  assert.equal(local.tel, live.tel)
  assert.equal(local.wa, live.wa)
  const custom = homeContacts({ _id: 'site', phone: '0212 555 01 89', whatsapp: '0090 533 555 01 88',
    email: 'ofis@example.com', address: 'Beylikdüzü', mapsUrl: 'http://maps.google.com/' })
  assert.equal(custom.tel, 'tel:+902125550189')
  assert.equal(custom.phone, '+90 212 555 01 89')
  assert.equal(custom.wa, 'https://wa.me/905335550188')
  assert.equal(custom.address, 'Beylikdüzü')
  assert.equal(custom.email, 'ofis@example.com')
  assert.equal(custom.map, null)
})

test('home introduces the team and proof before services, projects and properties', async () => {
  const src = await readFile(new URL('../src/pages/HomePage.jsx', import.meta.url), 'utf8')
  const parts = ['<PinnedHero ', 'id="studio"', 'className="vk-metrics"', 'className="vk-story"', 'id="references"', 'id="reviews"', 'id="services"', 'id="renewal"', 'id="projects"', 'id="process"', 'id="listings"', '<FeaturedCarousel', 'id="quote"']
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

test('service pages have complete briefs and preserve the shared contact categories in every language', async () => {
  const { serviceBrief } = await import('../src/lib/serviceBrief.js')
  const { FALLBACK_CONTACT_INTERESTS } = await import('../src/lib/contactInterests.js')
  for (const [language, copy] of Object.entries(translations)) {
    assert.match(copy.propertiesPage.found, /\{count\}/)
    for (const service of ['architecture', 'interior', 'renovation', 'construction']) {
      const brief = serviceBrief(language, service)
      assert.ok(brief.heading && brief.items.length === 3 && brief.items.every(item => item.trim()))
      const cards = copy[service + 'Page'].services
      assert.equal(cards.length, 4)
      assert.ok(cards.every(card => card.title.trim() && card.desc.trim()))
      assert.ok(FALLBACK_CONTACT_INTERESTS.some(item => item.id === serviceInterest(service)))
    }
  }
})

test('logo and review windows wrap without duplicates or missing the last slide', () => {
  assert.deepEqual(visibleEntries([], 0, 3), [])
  assert.deepEqual(visibleEntries([1, 2], 0, 3), [1, 2])
  assert.deepEqual(visibleEntries([1, 2, 3], 0, 3), [1, 2, 3])
  assert.deepEqual(visibleEntries([1, 2, 3, 4, 5, 6], 5, 3), [6, 1, 2])
  const list = Array.from({ length: 10 }, (_, i) => i)
  assert.deepEqual(list.flatMap(i => visibleEntries(list, i, 1)), list)
})

test('rotation respects the viewport, timer, motion preference, manual input and unmount', t => {
  const root = new EventTarget()
  const doc = new EventTarget()
  const preference = Object.assign(new EventTarget(), { matches: false })
  let notify, timeout, state, disconnected = false
  const fake = {
    window: { matchMedia: () => preference },
    document: doc,
    getComputedStyle: () => ({ direction: 'ltr' }),
    IntersectionObserver: class {
      constructor(fn) { notify = isIntersecting => fn([{ isIntersecting }]) }
      observe(target) { assert.equal(target, root) }
      disconnect() { disconnected = true }
    },
    setTimeout(fn, ms) { assert.equal(ms, 5000); timeout = fn; return fn },
    clearTimeout(id) { if (id === timeout) timeout = undefined },
  }
  for (const [key, value] of Object.entries(fake)) {
    const old = Object.getOwnPropertyDescriptor(globalThis, key)
    t.after(() => old ? Object.defineProperty(globalThis, key, old) : delete globalThis[key])
    Object.defineProperty(globalThis, key, { value, configurable: true })
  }

  const click = step => {
    root.closest = () => ({ hasAttribute: name => name === 'data-toggle' && !step, dataset: { step } })
    root.dispatchEvent(new Event('click'))
  }
  const stop = connectRail(root, 6, value => { state = value })
  assert.equal(timeout, undefined)
  notify(true)
  timeout()
  assert.equal(state.index, 1)
  click('-1')
  click('-1')
  assert.equal(state.index, 5)
  click('1')
  assert.equal(state.index, 0)
  click()
  assert.equal(timeout, undefined)
  click()
  assert.equal(typeof timeout, 'function')
  doc.hidden = true
  doc.dispatchEvent(new Event('visibilitychange'))
  assert.equal(timeout, undefined)
  doc.hidden = false
  doc.dispatchEvent(new Event('visibilitychange'))
  assert.equal(typeof timeout, 'function')
  preference.matches = true
  preference.dispatchEvent(new Event('change'))
  assert.equal(timeout, undefined)
  click('1')
  assert.deepEqual(state, { index: 1, paused: true })
  stop()
  assert.ok(disconnected)
  click('1')
  assert.equal(state.index, 1)
})
