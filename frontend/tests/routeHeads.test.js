import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { publicPageHeads } from '../scripts/routeHeads.mjs'
import { SITE_URL, serviceMeta } from '../src/lib/serviceMeta.js'
import t from '../src/locales/translations.js'

const text = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8')
const index = text('index.html').replace('/src/main.jsx', '/assets/app-example.js')
const rules = JSON.parse(text('vercel.json')).rewrites
const pages = new Map()
publicPageHeads.generateBundle.handler.call({
  emitFile: file => pages.set('/' + file.fileName, file.source),
}, {}, { 'index.html': { source: index } })

test('public metadata targets exactly eight existing routes and preserves the app fallback', () => {
  const expected = ['/about', '/architecture', '/construction', '/contact', '/interior-design', '/properties', '/renovation', '/team']
  assert.deepEqual(rules.slice(0, -1).map(rule => rule.source).sort(), expected)
  assert.deepEqual(rules.at(-1), { source: '/(.*)', destination: '/' })
  assert.equal(pages.size, expected.length)
  for (const { source, destination } of rules.slice(0, -1)) {
    assert.ok(text('src/App.jsx').includes('path="' + source + '"'))
    assert.ok(text('public/sitemap.xml').includes(SITE_URL + source + '</loc>'))
    const html = pages.get(destination)
    const key = source === '/interior-design' ? 'interior' : source.slice(1)
    const title = t.tr.seo[key] + ' | VarliKent'
    const description = t.tr.seoDescriptions[key]
    assert.ok(html.includes('<title>' + title + '</title>'))
    assert.ok(html.includes('rel="canonical" href="' + SITE_URL + source + '"'))
    assert.ok(html.includes('property="og:url" content="' + SITE_URL + source + '"'))
    for (const name of ['description', 'og:description', 'twitter:description']) {
      assert.ok(html.includes('"' + name + '" content="' + description + '"'))
    }
    for (const name of ['og:title', 'twitter:title']) assert.ok(html.includes('"' + name + '" content="' + title + '"'))
    assert.equal(html.split('<body>')[1], index.split('<body>')[1])
    assert.equal(html.match(/<title>/g).length, 1)
  }
})

test('the four static covers match the runtime services, with localized CMS overrides', () => {
  for (const slug of ['architecture', 'interior-design', 'construction', 'renovation']) {
    const html = pages.get('/pages/' + slug + '.html')
    const { image, jsonLd } = serviceMeta(slug, 'Özel başlık', 'Yeni açıklama')
    assert.equal(jsonLd['@type'], 'Service')
    assert.equal(jsonLd.name, 'Özel başlık')
    assert.equal(jsonLd.description, 'Yeni açıklama')
    assert.equal(jsonLd.url, SITE_URL + '/' + slug)
    assert.equal(jsonLd.image, image)
    assert.ok(html.includes('property="og:image" content="' + image + '"'))
    assert.ok(html.includes('name="twitter:image" content="' + image + '"'))
    assert.ok(!html.includes('og:image:width') && !html.includes('og:image:height'))
    assert.equal(readFileSync(new URL('../public' + new URL(image).pathname, import.meta.url)).toString('ascii', 8, 12), 'WEBP')
  }
})
