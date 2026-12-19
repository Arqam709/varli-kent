// F5: the admin-managed construction gallery is back on /construction, with
// its existing controls: the Page Content "showroom" section switch and the
// Site Settings showroomEnabled.construction switch.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { pageFieldPreview } from '../src/lib/pageContentCatalogue.js'
import translations from '../src/locales/publicCatalog.js'

const page = () => readFile(new URL('../src/pages/ConstructionPage.jsx', import.meta.url), 'utf8')

test('the construction page loads its own showroom and renders it in the shared gallery', async () => {
  const source = await page()
  assert.match(source, /api\.get\('\/showroom\/construction'/)
  assert.match(source, /<WorkGallery service="construction" images=\{images\} dark=\{bandFor\('showroom'\) === 'dark'\} \/>/)
})

test('both existing visibility controls gate the gallery and its request', async () => {
  const source = await page()
  assert.match(source, /const galleryEnabled = isSectionVisible\('showroom'\) && settings\?\.showroomEnabled\?\.construction !== false/)
  assert.match(source, /if \(loading \|\| !galleryEnabled\) return/)
  assert.match(source, /\{galleryEnabled && images\.length > 0 && \(/)
  assert.match(source, /item\?\.visible !== false/)
})

test('gallery headings use the showroom fields; the progress card keeps its own label', async () => {
  const source = await page()
  assert.match(source, /cms\('showroomLabel', p\.showroomLabel\)/)
  assert.match(source, /cms\('showroomHeading', p\.showroomHeading\)/)
  assert.match(source, /cms\('progressLabel', p\.progressLabel\)/)
  assert.doesNotMatch(source, /cms\('showroomLabel', cms\('progressLabel'|cms\('showroomHeading', project\.name\)/)
})

test('the editor preview shows the gallery wording for the construction showroom fields', () => {
  for (const language of ['en', 'tr']) {
    assert.equal(pageFieldPreview('construction', 'showroomLabel', language).builtIn, translations[language].constructionPage.showroomLabel)
    assert.equal(pageFieldPreview('construction', 'showroomHeading', language).builtIn, translations[language].constructionPage.showroomHeading)
  }
})
