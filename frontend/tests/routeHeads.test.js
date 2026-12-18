import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { renewalCopy } from '../src/lib/renewalCopy.js'
import { publicPageHeads } from '../scripts/routeHeads.mjs'
import { SITE_URL, serviceMeta } from '../src/lib/serviceMeta.js'
import t, { visitorCodes } from '../src/locales/publicCatalog.js'

const text = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8')
const index = text('index.html').replace('/src/main.jsx', '/assets/app-example.js')
const rules = JSON.parse(text('vercel.json')).rewrites
const pages = new Map()
publicPageHeads.generateBundle.handler.call({
  emitFile: file => pages.set('/' + file.fileName, file.source),
}, {}, { 'index.html': { source: index } })

test('public metadata matches the sitemap, including privacy, and preserves the app fallback', () => {
  const expected = ['/about', '/architecture', '/construction', '/contact', '/interior-design', '/kentsel-donusum-kat-karsiligi', '/privacy', '/properties', '/renovation', '/team']
  const urls = [...text('public/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
  assert.deepEqual(urls.sort(), ['/', ...expected].map(path => SITE_URL + path))
  assert.deepEqual(rules.slice(0, -1).map(rule => rule.source).sort(), expected)
  assert.deepEqual(rules.at(-1), { source: '/(.*)', destination: '/' })
  assert.equal(pages.size, expected.length)
  for (const { source, destination } of rules.slice(0, -1)) {
    assert.ok(text('src/App.jsx').includes('path="' + source + '"'))
    assert.ok(text('public/sitemap.xml').includes(SITE_URL + source + '</loc>'))
    const html = pages.get(destination)
    const key = source === '/interior-design' ? 'interior' : source.slice(1)
    const renewal = key === 'kentsel-donusum-kat-karsiligi' ? renewalCopy('tr') : null
    const title = (renewal?.title || t.tr.seo[key]) + ' | VarliKent'
    const description = renewal?.description || t.tr.seoDescriptions[key]
    assert.ok(html.includes('<title>' + title + '</title>'))
    assert.ok(html.includes('rel="canonical" href="' + SITE_URL + source + '"'))
    assert.ok(html.includes('property="og:url" content="' + SITE_URL + source + '"'))
    for (const name of ['description', 'og:description', 'twitter:description']) {
      assert.ok(html.includes('"' + name + '" content="' + description + '"'))
    }
    for (const name of ['og:title', 'twitter:title']) assert.ok(html.includes('"' + name + '" content="' + title + '"'))
    assert.equal(html.split('<body>')[1], index.split('<body>')[1])
    assert.equal(html.match(/<title>/g).length, 1)
    assert.doesNotMatch(html, /hreflang|FAQPage|undefined/)
  }
})

test('the five static covers match the runtime services, with localized CMS overrides', () => {
  for (const slug of ['architecture', 'interior-design', 'construction', 'renovation', 'kentsel-donusum-kat-karsiligi']) {
    const html = pages.get('/pages/' + slug + '.html')
    const { image, jsonLd } = serviceMeta(slug, 'Özel başlık', 'Yeni açıklama')
    assert.equal(jsonLd['@type'], 'Service')
    assert.equal(jsonLd.name, 'Özel başlık')
    assert.equal(jsonLd.description, 'Yeni açıklama')
    assert.equal(jsonLd.url, SITE_URL + '/' + slug)
    assert.equal(jsonLd.image, image)
    const data = html.match(/<script type="application\/ld\+json" id="vk-page-jsonld">([^<]+)<\/script>/)
    const page = slug === 'kentsel-donusum-kat-karsiligi' ? renewalCopy('tr') : t.tr[(slug === 'interior-design' ? 'interior' : slug) + 'Page']
    const service = JSON.parse(data[1])
    assert.deepEqual(service, serviceMeta(slug, page.h1, page.subtitle || page.intro).jsonLd)
    assert.equal(service.provider['@id'], SITE_URL + '/#office')
    assert.deepEqual(service.areaServed, ['Gürpınar, Beylikdüzü', 'Beylikdüzü', 'Büyükçekmece', 'İstanbul'])
    assert.equal(html.match(/id="vk-page-jsonld"/g).length, 1)
    assert.ok(html.includes('fetchpriority="high" href="' + new URL(image).pathname + '"'))
    assert.ok(html.includes('property="og:image" content="' + image + '"'))
    assert.ok(html.includes('name="twitter:image" content="' + image + '"'))
    assert.ok(!html.includes('og:image:width') && !html.includes('og:image:height'))
    assert.equal(readFileSync(new URL('../public' + new URL(image).pathname, import.meta.url)).toString('ascii', 8, 12), 'WEBP')
  }
})

test('public business metadata names the actual office without publishing example ratings', () => {
  const office = JSON.parse(index.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])
  assert.equal(office['@type'], 'LocalBusiness')
  assert.equal(office['@id'], SITE_URL + '/#office')
  assert.equal(office.email, 'varlikent@gmail.com')
  assert.equal(office.telephone, '+905331664910')
  assert.equal(new URL(office.hasMap).searchParams.get('query_place_id'), 'ChIJZ9vYy0ZftRQR76JEZiSTvF0')
  assert.equal(office.address.postalCode, '34528')
  assert.match(office.address.streetAddress, /Gürpınar.*Tevfik Fikret.*Violet.*20C/)
  assert.equal(office.address.addressLocality, 'Beylikdüzü')
  assert.equal(office.address.addressRegion, 'İstanbul')
  assert.doesNotMatch(index, /aggregateRating|reviewCount|hreflang/)
})

test('the visitor catalogue uses the same location in About headings and metadata', () => {
  for (const code of visitorCodes) {
    const { seo, seoDescriptions, aboutPage } = t[code]
    assert.doesNotMatch([seo.about, seoDescriptions.about, aboutPage.heroLabel].join(' '), /Gürpınar|Гюрпынар|غوربينار/)
    assert.doesNotMatch(seo.privacy, /Varl[ıi] ?Kent/i)
  }
  assert.equal(t.tr.aboutPage.heroLabel, 'İstanbul · Beylikdüzü')
  assert.ok(t.tr.seo.contact.endsWith(t.tr.aboutPage.heroLabel))
  assert.match(t.tr.seoDescriptions.contact, /Gürpınar/)
})
