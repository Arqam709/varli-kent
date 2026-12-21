// Admin-managed homepage text is authoritative. Deniz's new homepage copy is
// the built-in default for a field nobody has saved; a saved value, even one
// equal to an older default, is shown exactly as saved.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { pageFieldPreview } from '../src/lib/pageContentCatalogue.js'
import { enquiryCopy, hasHomeCopy, homeDefault } from '../src/lib/enquiry.js'
import { listingCountLabel } from '../src/lib/homeUI.js'
import translations, { visitorCodes } from '../src/locales/publicCatalog.js'

const saved = (en, tr) => ({ type: 'text', sourceLang: 'en', en, ...(tr ? { tr } : {}) })
const shown = (key, language, field) => pageFieldPreview('home', key, language, field).text

test('saved hero and call-to-action wording is shown as saved, including former defaults', () => {
  assert.equal(shown('heroCtaPrimary', 'en', saved('Explore Services', 'Hizmetleri Keşfedin')), 'Explore Services')
  assert.equal(shown('heroCtaPrimary', 'tr', saved('Explore Services', 'Hizmetleri Keşfedin')), 'Hizmetleri Keşfedin')
  assert.equal(shown('heroHeading1', 'en', saved('We Design, Build\n')), 'We Design, Build\n')
  assert.equal(shown('heroLabel', 'en', saved(translations.en.hero.label)), translations.en.hero.label)
  assert.equal(shown('ctaBrowse', 'en', saved('Explore Services')), 'Explore Services')
})

test('a field nobody has saved shows the new homepage copy', () => {
  for (const language of ['en', 'tr', 'es', 'ur']) {
    const t = translations[language]
    const copy = enquiryCopy[language]
    assert.equal(shown('heroHeading1', language), copy.heading[0])
    assert.equal(shown('heroHeading3', language), copy.heading[2])
    assert.equal(shown('heroCtaPrimary', language), t.constructionPage.ctaPrimary)
    assert.equal(shown('ctaBrowse', language), t.constructionPage.ctaPrimary)
  }
})

test('a saved studio note is shown, even when it repeats an older default; an unsaved note stays empty', () => {
  const seed = 'A refined approach to property — from design to delivery.'
  assert.equal(shown('trustHeading', 'en', saved(seed)), seed)
  assert.equal(shown('trustHeading', 'en'), '')
  assert.equal(shown('trustBody', 'en'), '')
  assert.equal(shown('trustLabel', 'en'), translations.en.trust.label)
})

test('the homepage no longer rewrites saved values after reading them', async () => {
  const home = await readFile(new URL('../src/pages/HomePage.jsx', import.meta.url), 'utf8')
  assert.doesNotMatch(home, /revisedCopy|studioNoteField/)
})

test('reference headings are independent from listing links and still respect saved copy', () => {
  const platforms = { partners: [{ name: 'Sahibinden' }, { name: 'Emlakjet' }] }
  assert.equal(pageFieldPreview('home', 'partnersLabel', 'en', saved('Our references'), platforms).text, 'Our references')
  for (const language of visitorCodes) {
    const t = translations[language]
    const preview = pageFieldPreview('home', 'partnersLabel', language, undefined, platforms)
    assert.equal(preview.text, t.partners.label)
    assert.equal(preview.text, t.accessibility.partnersSection)
    assert.notEqual(preview.text, t.homeExtras.platforms)
  }
})

const cleared = { type: 'text', sourceLang: 'en', en: '' }

test('clearing a home field restores the same captions as a new page in every language', () => {
  assert.equal(hasHomeCopy(cleared), false)
  for (const language of visitorCodes) {
    for (const key of ['heroLabel', 'heroHeading1', 'heroHeading2', 'heroHeading3', 'heroCtaPrimary', 'heroCtaSecondary', 'ctaBrowse', 'trustHeading', 'trustBody']) {
      const preview = pageFieldPreview('home', key, language, cleared)
      assert.equal(preview.text, pageFieldPreview('home', key, language).text)
      assert.equal(preview.text, homeDefault(key, translations[language], language) ?? preview.builtIn)
    }
  }
  const line = [1, 2, 3].map(n => pageFieldPreview('home', 'heroHeading' + n, 'tr', cleared).text)
  assert.equal(line.join(' '), 'Altı hizmet, tek çatı altında')
  assert.equal(enquiryCopy.tr.renewal, 'Kentsel Dönüşüm')
  for (const language of visitorCodes) assert.ok(enquiryCopy[language].renewal.trim())
  assert.equal(pageFieldPreview('home', 'heroCtaSecondary', 'tr', cleared).text, 'İlanları gör')
})

test('a saved caption still takes priority over the home defaults', () => {
  const saved = { type: 'text', sourceLang: 'tr', tr: 'Özel başlık', en: 'Custom heading' }
  assert.equal(hasHomeCopy(saved), true)
  assert.equal(pageFieldPreview('home', 'heroHeading1', 'tr', saved).text, saved.tr)
  assert.equal(pageFieldPreview('home', 'heroHeading1', 'en', saved).text, saved.en)
})

test('reset statistics follow the office records in the correct order', () => {
  const about = { stats: [{ label: 'YILLIK DENEYİM', value: '4+' }, { label: 'LİSTELENEN MÜLK', value: '105+' }] }
  for (const language of visitorCodes) {
    for (const i of [0, 1]) {
      const preview = pageFieldPreview('home', 'statsLabel' + (i + 1), language, cleared, { about })
      assert.equal(preview.text, translations[language].aboutPage.stats[i])
    }
  }
})

test('the listing counter inflects built-in labels only', () => {
  assert.equal(listingCountLabel('en', 1, translations.en.browse.listings), 'listing available')
  assert.equal(listingCountLabel('en', 2, translations.en.browse.listings), 'listings available')
  assert.equal(listingCountLabel('de', 1, 'Angebote im Büro'), 'Angebote im Büro')
})
