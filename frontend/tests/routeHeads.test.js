import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { renewalCopy } from '../src/lib/renewalCopy.js'
import { publicPageHeads } from '../scripts/routeHeads.mjs'
import { SITE_URL, serviceMeta } from '../src/lib/serviceMeta.js'
import t, { visitorCodes } from '../src/locales/publicCatalog.js'

const text = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8')
const index = text('index.html').replace('/src/main.jsx', '/assets/app-example.js')
const config = JSON.parse(text('vercel.json'))
const rules = config.rewrites
const bundle = { 'index.html': { source: index } }
const pages = new Map()
publicPageHeads.generateBundle.handler.call({
  emitFile: file => pages.set('/' + file.fileName, file.source),
}, {}, bundle)

test('public metadata matches the sitemap, including privacy, and preserves the app fallback', () => {
  const expected = ['/about', '/architecture', '/construction', '/contact', '/interior-design', '/kentsel-donusum-kat-karsiligi', '/privacy', '/properties', '/renovation', '/team']
  const urls = [...text('public/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
  assert.deepEqual(urls.sort(), ['/', ...expected].map(path => SITE_URL + path))
  const publicRules = rules.filter(rule => !['/pages/account.html', '/pages/listing.html'].includes(rule.destination))
  assert.deepEqual(publicRules.map(rule => rule.source).sort(), expected)
  assert.equal(pages.size, expected.length + 3)
  for (const { source, destination } of publicRules) {
    assert.ok(text('src/App.jsx').includes('path="' + source + '"'))
    assert.ok(text('public/sitemap.xml').includes(SITE_URL + source + '</loc>'))
    const html = pages.get(destination)
    const key = source === '/interior-design' ? 'interior' : source.slice(1)
    const renewal = key === 'kentsel-donusum-kat-karsiligi' ? renewalCopy('tr') : null
    const title = (renewal?.title || t.tr.seo[key]) + ' | Varlı Kent'
    const description = renewal?.description || t.tr.seoDescriptions[key]
    assert.ok(html.includes('<title>' + title + '</title>'))
    assert.ok(html.includes('rel="canonical" href="' + SITE_URL + source + '"'))
    assert.ok(html.includes('property="og:url" content="' + SITE_URL + source + '"'))
    for (const name of ['description', 'og:description', 'twitter:description']) {
      assert.ok(html.includes('"' + name + '" content="' + description + '"'))
    }
    for (const name of ['og:title', 'twitter:title']) assert.ok(html.includes('"' + name + '" content="' + title + '"'))
    assert.match(html, /<script [^>]*src="\/assets\/app-example.js"/)
    assert.match(html, /<h1>[^<]+<\/h1>/)
    assert.match(html, /<a href="\/contact">/)
    assert.equal(html.includes('homeHero.webp'), false)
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
  assert.equal(office.email, 'info@varlikent.com')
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

test('the first response is useful even before the app or its sign-in libraries load', () => {
  const home = bundle['index.html'].source
  assert.match(home, /<h1>Altı hizmet, tek çatı altında<\/h1>/)
  assert.match(home, /fetchpriority="high" href="\/images\/homeHero.webp"/)
  assert.match(home, /"legalName":"VARLI KENT İNŞAAT/)
  const linked = [...home.matchAll(/<a href="(\/[^"]*)">/g)].map(m => m[1])
  const sitemap = [...text('public/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname)
  assert.deepEqual(new Set(linked), new Set(sitemap))
  // F2: the build cannot read Site Settings, so the static first view invents no
  // phone or email. React shows the admin's saved contacts as soon as it boots.
  for (const path of ['/index.html', ...[...pages.keys()]]) {
    const html = path === '/index.html' ? home : pages.get(path)
    assert.doesNotMatch(html, /href="(tel:|mailto:)/, path)
  }
  assert.doesNotMatch(home, /undefined|noindex/)
  // The build-time view is removed after boot. Never style the React hero with it.
  assert.match(home, /<main id="vk-initial-html"/)
  assert.doesNotMatch(home, /\.vk-first\b/)
  assert.doesNotMatch(text('src/pages/HomePage.jsx'), /vk-initial-html/)
  assert.doesNotMatch(text('src/main.jsx'), /msal|googleClientId|GoogleOAuthProvider/i)
})

test('every router destination works on direct visit, and unknown URLs use the 404 document', () => {
  const routes = [...text('src/App.jsx').matchAll(/<Route path="([^"]+)"/g)].map(m => m[1])
  for (const route of routes.filter(path => !['/', '*'].includes(path))) {
    const rewrite = rules.find(rule => rule.source === route ||
      (rule.source.endsWith('/:path*') && (route + '/').startsWith(rule.source.slice(0, -6))))
    if (rewrite) assert.ok(pages.has(rewrite.destination), route)
    else assert.ok(config.redirects.some(r => r.source === route && r.destination.startsWith('/properties?')), route)
  }
  assert.ok(!rules.some(r => r.source === '/(.*)'))
  assert.match(pages.get('/404.html'), /<h1>Sayfa bulunamadı<\/h1>/)
  for (const path of ['/404.html', '/pages/account.html', '/pages/listing.html']) {
    const html = pages.get(path)
    assert.doesNotMatch(html, /rel="canonical"|property="og:url"|#office|homeHero.webp/)
    assert.match(html, /app-example.js/)
    assert.equal(html.includes('noindex, nofollow'), path !== '/pages/listing.html')
  }
})

test('the home page identifies the brand and provides crawlable square PNG icons', () => {
  const home = bundle['index.html'].source
  const site = JSON.parse(home.match(/<script type="application\/ld\+json" id="vk-page-jsonld">([^<]+)<\/script>/)[1])
  assert.equal(site['@type'], 'WebSite')
  assert.equal(site.name, 'Varlı Kent')
  assert.equal(site.url, SITE_URL + '/')
  assert.equal(site.publisher['@id'], SITE_URL + '/#office')
  assert.equal(home.match(/id="vk-page-jsonld"/g).length, 1)
  for (const html of pages.values()) assert.ok(!html.includes('"@type":"WebSite"'))
  for (const [name, size] of [['favicon.png', 96], ['apple-touch-icon.png', 180], ['varli-kent-logo.png', 512]]) {
    assert.ok(home.includes('/' + name))
    const png = readFileSync(new URL('../public/' + name, import.meta.url))
    assert.equal(png.toString('ascii', 1, 4), 'PNG')
    assert.equal(png.readUInt32BE(16), size)
    assert.equal(png.readUInt32BE(20), size)
  }
  for (const code of visitorCodes) {
    const { architecturePage, seo, settingsPage, forgotPasswordPage } = t[code]
    assert.match(architecturePage.subtitle, /30/)
    assert.doesNotMatch([seo.home, settingsPage.footerTagline, forgotPasswordPage.heroTitle].join(' '), /lüks gayrimenkul|luxury real estate/i)
  }
})

test('regional search results name both districts and distinguish services on first load', () => {
  const home = bundle['index.html'].source
  const headings = new Set()
  const snippets = new Set()
  for (const path of ['home', 'architecture', 'interior-design', 'construction', 'renovation', 'properties', 'kentsel-donusum-kat-karsiligi']) {
    const html = path === 'home' ? home : pages.get('/pages/' + path + '.html')
    const title = html.match(/<title>([^<]+)<\/title>/)[1]
    const description = html.match(/<meta name="description" content="([^"]+)"/)[1]
    assert.match(description, /Beylikdüzü.*Büyükçekmece/)
    if (path === 'home') {
      assert.equal(title, 'Varlı Kent | Mimarlık, İç Mimarlık ve Tadilat')
      assert.doesNotMatch(description, /inşaat/i)
      assert.match(description, /renovasyon.*Kentsel dönüşüm ve kat karşılığı/)
    } else assert.match(title, /Beylikdüzü.*Büyükçekmece/)
    assert.ok(!headings.has(title) && !snippets.has(description))
    headings.add(title)
    snippets.add(description)
    assert.ok(html.includes('property="og:title" content="' + title + '"'))
    assert.ok(html.includes('name="twitter:description" content="' + description + '"'))
  }
  assert.ok(home.includes('<title>Varlı Kent | ' + t.tr.seo.home + '</title>'))
  assert.ok(home.includes('name="description" content="' + t.tr.seoDescriptions.home + '"'))
  assert.match(t.tr.seoDescriptions.home, /mimarlık, iç mimarlık, tadilat ve renovasyon/)
})
