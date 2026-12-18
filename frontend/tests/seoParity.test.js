import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import test from 'node:test'

import { buildPropertyJsonLd } from '../src/lib/propertyJsonLd.js'
import { JSONLD_ID, serializeJsonLd, setJsonLd } from '../src/lib/useSeo.js'
import translations from '../src/locales/translations.js'

const fullProperty = {
  _id: 'property-123',
  title: 'Bosphorus Apartment',
  description: 'A public listing description.',
  listingType: 'Sale',
  propertyType: 'Apartment',
  status: 'Available',
  price: 1250000,
  currency: 'EUR',
  mainImage: 'https://cdn.example.com/main.jpg',
  images: [
    '',
    'https://cdn.example.com/main.jpg',
    'data:image/png;base64,private',
    'https://cdn.example.com/second.jpg',
  ],
  beds: 0,
  baths: 2,
  sqm: 145,
  address: 'Publicly displayed address',
  district: 'Besiktas',
  location: {
    lat: 41.123456789,
    lng: 29.987654321,
    isApproximate: true,
    approxRadiusKm: 5,
  },
  exactLocation: { latitude: 41.123456789, longitude: 29.987654321 },
  privateAddress: 'PRIVATE ADDRESS SENTINEL',
  adminLocation: { secret: 'ADMIN LOCATION SENTINEL' },
}

test('builds the donor Residence/Offer structure with CURRENT fields', () => {
  const result = buildPropertyJsonLd(fullProperty, fullProperty._id)

  assert.equal(result['@context'], 'https://schema.org')
  assert.equal(result['@type'], 'Apartment')
  assert.equal(result.url, 'https://www.varlikent.com/properties/property-123')
  assert.equal(result.name, fullProperty.title)
  assert.equal(result.description, fullProperty.description)
  assert.deepEqual(result.image, [
    'https://cdn.example.com/main.jpg',
    'https://cdn.example.com/second.jpg',
  ])
  assert.equal(result.numberOfRooms, 0)
  assert.equal(result.numberOfBathroomsTotal, 2)
  assert.deepEqual(result.floorSize, {
    '@type': 'QuantitativeValue',
    value: 145,
    unitCode: 'MTK',
  })
  assert.deepEqual(result.address, {
    '@type': 'PostalAddress',
    addressLocality: 'Besiktas',
    addressRegion: 'Istanbul',
    addressCountry: 'TR',
  })
  assert.equal(result.offers.price, 1250000)
  assert.equal(result.offers.priceCurrency, 'EUR')
  assert.equal(result.offers.availability, 'https://schema.org/InStock')
  assert.equal(result.offers.businessFunction, 'http://purl.org/goodrelations/v1#Sell')
})

test('never serializes private or approximate coordinates and admin-only fields', () => {
  const serialized = JSON.stringify(buildPropertyJsonLd(fullProperty, fullProperty._id))

  for (const forbidden of [
    '41.123456789',
    '29.987654321',
    'exactLocation',
    'privateAddress',
    'PRIVATE ADDRESS SENTINEL',
    'adminLocation',
    'ADMIN LOCATION SENTINEL',
    fullProperty.address,
    'latitude',
    'longitude',
  ]) {
    assert.equal(serialized.includes(forbidden), false, forbidden)
  }
  assert.equal(serialized.includes('GeoCoordinates'), false)
})

test('keeps the public address for listings with exact locations', () => {
  const exact = { ...fullProperty, location: { isApproximate: false } }
  assert.equal(buildPropertyJsonLd(exact, exact._id).address.streetAddress, exact.address)
})

test('omits unsupported, empty, and non-finite fields', () => {
  for (const price of [undefined, null, '100', Number.NaN, Number.POSITIVE_INFINITY]) {
    const result = buildPropertyJsonLd({
      _id: 'minimal',
      title: 'Minimal',
      listingType: 'Rent',
      price,
      currency: '',
      images: ['', 'relative.jpg'],
      district: '',
      address: '',
      description: '',
      beds: Number.NaN,
      baths: Number.POSITIVE_INFINITY,
      sqm: 0,
    }, 'minimal')

    assert.equal('offers' in result, false)
    assert.equal('image' in result, false)
    assert.equal('description' in result, false)
    assert.equal('address' in result, false)
    assert.equal('numberOfRooms' in result, false)
    assert.equal('numberOfBathroomsTotal' in result, false)
    assert.equal('floorSize' in result, false)
    assert.equal(JSON.stringify(result).includes('null'), false)
  }
})

test('preserves valid numeric zero values', () => {
  const result = buildPropertyJsonLd({
    _id: 'zero',
    title: 'Studio',
    listingType: 'Rent',
    price: 0,
    currency: 'TL',
    beds: 0,
    baths: 0,
  }, 'zero')

  assert.equal(result.numberOfRooms, 0)
  assert.equal(result.numberOfBathroomsTotal, 0)
  assert.equal(result.offers.price, 0)
  assert.equal(result.offers.priceCurrency, 'TRY')
  assert.equal(result.offers.businessFunction, 'http://purl.org/goodrelations/v1#LeaseOut')
})

test('requires a property id and rejects stale route/property identity', () => {
  assert.equal(buildPropertyJsonLd({ title: 'No id' }), null)
  assert.equal(buildPropertyJsonLd({ _id: 'a', title: 'A' }, 'b'), null)
  assert.equal(buildPropertyJsonLd(null, 'a'), null)
})

const fakeDocument = () => {
  const byId = new Map()
  const children = []
  return {
    head: {
      appendChild(element) {
        children.push(element)
        byId.set(element.id, element)
      },
    },
    createElement() {
      return {
        id: '',
        type: '',
        textContent: '',
        remove() {
          byId.delete(this.id)
          const index = children.indexOf(this)
          if (index !== -1) children.splice(index, 1)
        },
      }
    },
    getElementById(id) {
      return byId.get(id) || null
    },
    children,
  }
}

test('escapes hostile text and adds, updates, and removes one JSON-LD script', () => {
  const hostile = '</script><script>alert("x")</script>'
  const serialized = serializeJsonLd({ name: hostile })
  assert.equal(serialized.includes('</script>'), false)
  assert.equal(JSON.parse(serialized).name, hostile)

  const document = fakeDocument()
  setJsonLd({ name: 'A' }, document)
  const first = document.getElementById(JSONLD_ID)
  assert.equal(document.children.length, 1)
  assert.equal(first.type, 'application/ld+json')

  setJsonLd({ name: hostile }, document)
  assert.equal(document.children.length, 1)
  assert.equal(document.getElementById(JSONLD_ID), first)
  assert.equal(first.textContent.includes('</script>'), false)
  assert.equal(JSON.parse(first.textContent).name, hostile)

  setJsonLd(null, document)
  assert.equal(document.children.length, 0)
  assert.equal(document.getElementById(JSONLD_ID), null)
})

test('robots protects reviewed private routes without blocking public properties', async () => {
  const robots = await readFile(new URL('../public/robots.txt', import.meta.url), 'utf8')
  assert.match(robots, /^User-agent: \*$/m)
  assert.match(robots, /^Sitemap: https:\/\/www\.varlikent\.com\/sitemap\.xml$/m)

  for (const route of ['/admin', '/agent', '/login', '/register', '/settings', '/forgot-password', '/reset-password', '/favourites']) {
    assert.match(robots, new RegExp('^Disallow: ' + route.replace('/', '\\/') + '$', 'm'))
  }
  for (const route of ['/properties', '/architecture', '/construction', '/renovation', '/interior-design']) {
    assert.doesNotMatch(robots, new RegExp('^Disallow: ' + route.replace('/', '\\/') + '$', 'm'))
  }
  const directives = robots.match(/^Disallow: .+$/gm) || []
  assert.equal(new Set(directives).size, directives.length)
})

test('sitemap contains unique public www URLs and valid stable lastmod dates', async () => {
  const sitemap = await readFile(new URL('../public/sitemap.xml', import.meta.url), 'utf8')
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1])
  const lastmods = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(match => match[1])

  assert.ok(locations.length > 0)
  assert.equal(new Set(locations).size, locations.length)
  assert.ok(locations.every(location => location.startsWith('https://www.varlikent.com/')))
  assert.equal(lastmods.length, locations.length)
  assert.ok(lastmods.every(value => /^\d{4}-\d{2}-\d{2}$/.test(value)))
  assert.ok(lastmods.every(value => !Number.isNaN(Date.parse(value)) && Date.parse(value) <= Date.now()))
  assert.doesNotMatch(sitemap, /localhost|onrender\.com|vercel\.app/i)
  assert.doesNotMatch(sitemap, /\/(admin|agent|settings|messages|login|register|forgot-password|reset-password|favourites)(?:<|\/)/i)
})

/* ══════════ Wave 14C — page metadata coverage ══════════
 *
 * Every route in the sitemap is a page we are asking Google to index. A
 * page in the sitemap with no useSeo() call gets the site-wide default
 * title and description, so the crawler sees ten identical pages. These
 * tests tie the two lists together in both directions.
 */

const pageSources = async () => {
  const dir = new URL("../src/pages/", import.meta.url)
  const files = (await readdir(dir)).filter(name => name.endsWith(".jsx"))

  const entries = await Promise.all(files.map(async name => [
    name,
    (await readFile(new URL(name, dir), "utf8"))
      .replace(/^[ \t]*\/\*[\s\S]*?\*\//gm, " ")
      .replace(/^[ \t]*\/\/.*$/gm, " "),
  ]))

  return Object.fromEntries(entries)
}

// Static paths only — PropertyDetails builds its path from the route id.
const staticSeoPaths = (sources) =>
  Object.values(sources).flatMap(source =>
    [...source.matchAll(/^\s*path: '([^']+)',$/gm)].map(match => match[1])
  )

test('14C: every sitemapped route is a page that sets its own metadata', async () => {
  const sitemap = await readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  const routes = [...sitemap.matchAll(/<loc>https:\/\/www\.varlikent\.com(\/[^<]*)?<\/loc>/g)]
    .map(match => match[1] || "/")

  const covered = new Set(staticSeoPaths(await pageSources()))

  for (const route of routes) {
    assert.ok(covered.has(route), `${route} is in the sitemap but no page calls useSeo for it`)
  }
})

test('14C: every static useSeo path is a real sitemapped route', async () => {
  const sitemap = await readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")
  const routes = new Set(
    [...sitemap.matchAll(/<loc>https:\/\/www\.varlikent\.com(\/[^<]*)?<\/loc>/g)].map(m => m[1] || "/")
  )

  const paths = staticSeoPaths(await pageSources())
  assert.ok(paths.length >= routes.size, "fewer metadata calls than sitemap routes")

  for (const path of paths) {
    assert.ok(routes.has(path), `a page claims canonical ${path}, which is not in the sitemap`)
  }
  // One canonical per route: two pages claiming the same path is a
  // duplicate-content signal.
  assert.equal(new Set(paths).size, paths.length, `duplicate canonical paths: ${paths.join(", ")}`)
})

test('14C: pages use the CURRENT helper and never a second canonical host', async () => {
  const sources = await pageSources()

  for (const [name, source] of Object.entries(sources)) {
    if (!source.includes("useSeo(")) continue

    assert.match(source, /import useSeo from '\.\.\/lib\/useSeo'/, `${name} does not import the shared helper`)
    // The donor helper canonicalises to the bare apex domain. Nothing may
    // reintroduce it, in an import or a hand-written meta tag.
    assert.ok(!/https:\/\/varlikent\.com/.test(source), `${name} references the non-www host`)
    assert.ok(!/setCanonical|document\.title\s*=/.test(source), `${name} sets metadata outside useSeo`)
  }
})

test('14C: each page has distinct title and description text', async () => {
  const sources = await pageSources()
  const titles = []
  // Localization Phase 2: page titles are translations (`title: t.seo.home`),
  // so they are read from the catalogue — and must be distinct in EVERY
  // language, not just English.
  const seoKeys = []
  const descriptions = []
  const descriptionKeys = []

  for (const source of Object.values(sources)) {
    const call = source.match(/useSeo\(\{[\s\S]*?\n\s*\}\)/)
    if (!call) continue

    // \\. first, so an escaped apostrophe inside a single-quoted description
    // does not read as the closing quote.
    const title = call[0].match(/title: (['"`])((?:\\.|(?!\1).)*)\1/)
    const seoKey = call[0].match(/title: t\.seo\.(\w+),/)
    const description = call[0].match(/description: (['"`])((?:\\.|(?!\1).)*)\1/)
    if (title) titles.push(title[2])
    if (seoKey) seoKeys.push(seoKey[1])
    const descriptionKey = call[0].match(/description: t\.seoDescriptions\.(\w+),/)
    if (description) descriptions.push(description[2])
    if (descriptionKey) descriptionKeys.push(descriptionKey[1])
  }

  assert.ok(titles.length + seoKeys.length >= 10, `expected metadata on at least 10 pages, found ${titles.length + seoKeys.length}`)
  assert.equal(new Set(titles).size, titles.length, "two pages share a title")

  for (const lang of ['en', 'tr', 'ar', 'de', 'ru', 'ur']) {
    const resolved = seoKeys.map((key) => translations[lang].seo?.[key])
    for (const [i, value] of resolved.entries()) {
      assert.ok(typeof value === 'string' && value.trim(), `${lang}.seo.${seoKeys[i]} is missing`)
    }
    const all = [...titles, ...resolved]
    assert.equal(new Set(all).size, all.length, `two pages share a title in ${lang}`)
  }
  assert.equal(new Set(descriptions).size, descriptions.length, "two pages share a description")
  assert.ok(descriptions.length + descriptionKeys.length >= 10, `expected a description on at least 10 pages, found ${descriptions.length + descriptionKeys.length}`)

  for (const lang of ['en', 'tr', 'ar', 'de', 'ru', 'ur']) {
    const resolved = descriptionKeys.map((key) => translations[lang].seoDescriptions?.[key])
    for (const [i, value] of resolved.entries()) {
      assert.ok(typeof value === 'string' && value.trim(), `${lang}.seoDescriptions.${descriptionKeys[i]} is missing`)
    }
    assert.equal(new Set(resolved).size, resolved.length, `two pages share a description in ${lang}`)
  }
  for (const key of descriptionKeys) descriptions.push(translations.en.seoDescriptions[key])

  for (const description of descriptions) {
    assert.ok(description.length >= 50, `a description is too short to be useful: "${description}"`)
  }
})

test('14C: private and admin screens are never given indexable metadata', async () => {
  const sources = await pageSources()

  const isPrivate = (name) =>
    name.startsWith("Admin") ||
    name.startsWith("Agent") ||
    ["LoginPage.jsx", "RegisterPage.jsx", "ForgotPassword.jsx", "ResetPassword.jsx",
     "SettingsPage.jsx", "FavouritesPage.jsx"].includes(name)

  // The account screens title themselves so the browser tab is translated, but
  // every such call must opt out of indexing and claim no canonical path. Admin
  // and agent screens declare no metadata at all.
  const mayTitleItself = (name) => !name.startsWith("Admin") && !name.startsWith("Agent")

  for (const [name, source] of Object.entries(sources)) {
    if (!isPrivate(name)) continue
    const calls = source.match(/useSeo\(\{[^}]*\}\)/g) || []
    if (!mayTitleItself(name)) {
      assert.ok(!source.includes("useSeo"), `${name} is a private screen but declares SEO metadata`)
      continue
    }
    assert.equal((source.match(/useSeo\(/g) || []).length, calls.length, `${name} has a useSeo call this test cannot read`)
    for (const call of calls) {
      assert.match(call, /noindex: true/, `${name} is a private screen but its metadata is indexable`)
      assert.doesNotMatch(call, /\bpath:/, `${name} is a private screen but claims a canonical URL`)
    }
  }
})

test('14C: no page leaks a coordinate or an address into its metadata', async () => {
  // Wave 9 privacy, re-asserted at the page level: buildPropertyJsonLd is
  // already covered above, but a page could pass raw property data into
  // useSeo directly and bypass it.
  const sources = await pageSources()

  for (const [name, source] of Object.entries(sources)) {
    const call = source.match(/useSeo\(\{[\s\S]*?\n\s*\}\)/)
    if (!call) continue

    for (const leak of ["latitude", "longitude", "coordinates", "exactLocation", "GeoCoordinates"]) {
      assert.ok(!call[0].includes(leak), `${name} passes ${leak} into its metadata`)
    }
  }
})
