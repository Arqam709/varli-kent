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
    { dataset: { count: '5', percent: 'false' }, textContent: '5' },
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
  assert.equal(observed.size, 3)
  entered([{ target: targets[0], isIntersecting: false }])
  assert.equal(numbers[0].textContent, '200+')
  entered(targets.map(target => ({ target, isIntersecting: true })))
  assert.equal(observed.size, 0)
  assert.deepEqual(numbers.map(n => n.textContent), ['0+', '%0', '0'])
  const tick = (key, delay) => {
    const fn = frames.get(key)
    frames.delete(key)
    fn(performance.now() + delay)
  }
  tick(1, 500)
  const partial = Number.parseInt(numbers[0].textContent, 10)
  assert.ok(partial > 0 && partial < 200)
  tick(4, 1500)
  assert.equal(numbers[0].textContent, '200+')
  preference.matches = true
  changed()
  assert.equal(numbers[1].textContent, '%97')
  assert.equal(numbers[2].textContent, '5')
  assert.equal(frames.size, 0)
  stop()
  assert.equal(changed, null)
})

test('the interior gallery keeps the admin order from the showroom API; hidden items stay out', async () => {
  const facade = { _id: '6abf7077c5d64a2e3848cb78', order: 0, url: 'facade' }
  const kitchen = { _id: '6abf6f9cc5d64a2e3848cb6f', order: 6, url: 'kitchen' }
  const lounge = { _id: '6abf717dc5d64a2e3848cb8b', order: 13, url: 'lounge' }
  const get = async path => ({ data: { images: path === '/showroom/interior'
    ? [facade, { ...kitchen, visible: false }, lounge] : [] } })
  assert.deepEqual((await loadGalleries(get, {}, signal())).map(row => row.url), ['facade', 'lounge'])
  for (const file of ['lib/homeShowcase.js', 'pages/InteriorDesignPage.jsx']) {
    const source = await readFile(new URL('../src/' + file, import.meta.url), 'utf8')
    assert.doesNotMatch(source, /interiorLineup|6abf[0-9a-f]{20}/, file)
  }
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

// F2: Site Settings are the only source of contact details. Nothing is
// substituted for a saved value, and nothing is invented when one is missing.
test('saved Site Settings are shown as saved, including values that look like former placeholders', () => {
  const saved = homeContacts({ _id: 'site', email: 'info@varlikent.com', phone: '+90 530 123 4567', whatsapp: '905301234567',
    address: 'Nispetiye Cd. No:12, Levent, 34330 Beşiktaş/İstanbul, Türkiye', mapsUrl: 'https://maps.google.com/?q=Levent+Besiktas+Istanbul' })
  assert.equal(saved.email, 'info@varlikent.com')
  assert.equal(saved.phone, '+90 530 123 45 67')
  assert.equal(saved.tel, 'tel:+905301234567')
  assert.equal(saved.wa, 'https://wa.me/905301234567')
  assert.equal(saved.address, 'Nispetiye Cd. No:12, Levent, 34330 Beşiktaş/İstanbul, Türkiye')
  assert.equal(saved.map, 'https://maps.google.com/?q=Levent+Besiktas+Istanbul')
})

test('before settings load, or when a channel is missing or invalid, that channel is omitted, never invented', () => {
  for (const settings of [undefined, {}, { email: 'x@y.z' }]) {
    const none = homeContacts(settings)
    for (const key of ['phone', 'tel', 'wa', 'email', 'address', 'map']) assert.equal(none[key], '', key)
  }
  const partial = homeContacts({ _id: 'site', email: 'not an email', phone: 'call us', whatsapp: '', address: '  ', mapsUrl: 'javascript:alert(1)' })
  for (const key of ['phone', 'tel', 'wa', 'email', 'address', 'map']) assert.equal(partial[key], '', key)
})

test('office reception hours include both weekend days', () => {
  assert.deepEqual(homeContacts().hours, { weekdays: '09:00 – 19:00', saturday: '10:00 – 18:00', sunday: '10:00 – 18:00' })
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
  assert.equal(custom.map, '')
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
  for (const path of ['/kentsel-donusum-kat-karsiligi', '/#references', '/privacy', '/favourites', '/team', '/contact']) assert.ok(footer.includes(path))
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

// Drive both rails on the same clock, including a browser waking from a late frame.
function railTest(t) {
  const group = {}
  const doc = new EventTarget()
  const preference = Object.assign(new EventTarget(), { matches: false })
  let now = 0
  const timers = new Map()
  const createRoot = size => Object.assign(new EventTarget(), {
    dataset: { size: String(size) },
    closest: selector => selector === '.vk-reference-grid' ? group : null,
  })
  const fake = {
    window: { matchMedia: () => preference },
    document: doc,
    performance: { now: () => now },
    getComputedStyle: () => ({ direction: 'ltr' }),
    IntersectionObserver: class {
      constructor(fn) { this.notify = isIntersecting => fn([{ isIntersecting }]) }
      observe(target) { this.target = target; target.notify = this.notify }
      disconnect() { this.target.notify = null }
    },
    setTimeout(fn, ms) { timers.set(fn, now + ms); return fn },
    clearTimeout(fn) { timers.delete(fn) },
  }
  for (const [key, value] of Object.entries(fake)) {
    const old = Object.getOwnPropertyDescriptor(globalThis, key)
    t.after(() => old ? Object.defineProperty(globalThis, key, old) : delete globalThis[key])
    Object.defineProperty(globalThis, key, { value, configurable: true })
  }
  function advance(to, late = false) {
    while (timers.size) {
      const [fn, due] = [...timers].sort((a, b) => a[1] - b[1])[0]
      if (due > to) break
      now = late ? to : due
      timers.delete(fn)
      fn()
    }
    now = to
  }
  return { createRoot, advance, timers, doc, preference }
}

test('logos advance every 7s and reviews every 12s with staggered automatic transitions', t => {
  const { createRoot, advance, timers } = railTest(t)
  const logos = createRoot(3)
  const reviews = createRoot(1)
  const log = []
  const watch = (root, count) => connectRail(root, count, ({ index }) => log.push([performance.now(), root.dataset.size, index]))
  const dispose = [watch(logos, 6), watch(reviews, 10)]
  assert.equal(timers.size, 0)
  logos.notify(true)
  reviews.notify(true)
  log.length = 0
  advance(24000)
  assert.deepEqual(log, [[7000, '3', 1], [12000, '1', 1], [14000, '3', 2], [21000, '3', 3], [24000, '1', 2]])
  advance(84000)
  advance(110000, true)
  advance(240000)
  for (let i = 1; i < log.length; i++) assert.ok(log[i][0] - log[i - 1][0] >= 1800)
  assert.equal(new Set(log.filter(e => e[1] === '1').map(e => e[2])).size, 10)
  assert.equal(new Set(log.filter(e => e[1] === '3').map(e => e[2])).size, 6)
  dispose.forEach(stop => stop())
  assert.equal(timers.size, 0)
})

test('viewport, focus, hover, tab visibility and motion preferences gate autoplay only', t => {
  const { createRoot, advance, timers, doc, preference } = railTest(t)
  const root = createRoot(3)
  let state
  const stop = connectRail(root, 6, value => { state = value })
  const click = step => {
    root.closest = () => ({ dataset: { step } })
    root.dispatchEvent(new Event('click'))
  }
  root.notify(true)
  advance(7000)
  assert.equal(state.index, 1)
  root.notify(false)
  assert.equal(timers.size, 0)
  root.notify(true)
  root.dispatchEvent(Object.assign(new Event('pointerenter'), { pointerType: 'mouse' }))
  assert.equal(timers.size, 0)
  root.dispatchEvent(new Event('pointerleave'))
  assert.equal(timers.size, 1)
  root.dispatchEvent(new Event('focusin'))
  assert.equal(timers.size, 0)
  click('-1')
  click('-1')
  assert.deepEqual(state, { index: 5, manual: true })
  click('1')
  assert.equal(state.index, 0)
  root.dispatchEvent(new Event('focusout'))
  assert.equal(timers.size, 1)
  doc.hidden = true
  doc.dispatchEvent(new Event('visibilitychange'))
  assert.equal(timers.size, 0)
  doc.hidden = false
  doc.dispatchEvent(new Event('visibilitychange'))
  assert.equal(timers.size, 1)
  preference.matches = true
  preference.dispatchEvent(new Event('change'))
  assert.equal(timers.size, 0)
  click('1')
  assert.deepEqual(state, { index: 1, manual: true })
  preference.matches = false
  preference.dispatchEvent(new Event('change'))
  assert.equal(timers.size, 1)
  stop()
  assert.equal(root.notify, null)
  assert.equal(timers.size, 0)
  click('1')
  assert.equal(state.index, 1)
})
