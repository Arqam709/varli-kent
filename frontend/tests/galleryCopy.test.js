import test from 'node:test'
import assert from 'node:assert/strict'
import { galleryText } from '../src/lib/galleryCopy.js'

const languages = ['tr', 'en', 'de', 'ar', 'es', 'ru', 'zh', 'ja']

test('curated captions use the original wording as the lookup key', () => {
  const record = Object.freeze({sourceLang: 'tr', tr: 'makam ODASI 3d Render Çalışması', en: 'authority ROOM 3d Render Work'})
  assert.equal(galleryText(record, 'en', record.en), 'Executive office · 3D rendering')
  assert.equal(galleryText(record.tr, 'ja', record.en), '役員室の3Dパース')
  assert.equal(galleryText('salon 3d Render Çalışması', 'en', ''), 'Living room · 3D rendering')
  assert.equal(galleryText('mağaza 3d Render Çalışması', 'ru', ''), 'Магазин · 3D-визуализация')
  assert.equal(galleryText('HZ ALİ CAMİİ', 'tr', ''), 'Hz. Ali Camii')
  for (const lang of languages) {
    assert.equal(galleryText('Feza Park Villaları', lang, ''), galleryText('Feza park villaları', lang, 'missing'))
    assert.equal(galleryText('banyo 3d Render Çalışması', lang, ''), galleryText('Banyo 3d Render Çalışması', lang, 'missing'))
  }
})

test('architecture translations distinguish the count of villas from the number of designs', () => {
  const text = 'İstanbul Büyükçekmece\nArsa Alanı: 30.000m2\n22 Adet 3 Farklı Tipte Villadan Oluşan Proje'
  const variants = languages.map(lang => galleryText({sourceLang: 'tr', tr: text}, lang, ''))
  assert.equal(new Set(variants).size, languages.length)
  for (const variant of variants) {
    assert.match(variant, /22/)
    assert.match(variant, /30[., ]000/)
    assert.doesNotMatch(variant, /&#10;/)
  }
  assert.match(variants[1], /22 villas in three/)
})

test('an edited, absent or unrecognised source leaves the caller’s fallback untouched', () => {
  const original = '3D DIŞ CEPHE TASARIMI'
  const revised = '3D DIŞ CEPHE TASARIMI VE PEYZAJ'
  for (const value of [
    original + ' ', revised, {sourceLang:'tr', tr: revised, en: original},
    {sourceLang:'en', tr: original, en: revised}, {sourceLang:'en', tr: original},
    {sourceLang:'tr', tr:'', en:original}, null, undefined, false, [], {}, '__proto__',
  ]) assert.equal(galleryText(value, 'en', 'CMS copy'), 'CMS copy')
  assert.equal(galleryText(original, 'ur', 'CMS copy'), 'CMS copy')
  assert.equal(galleryText(original, 'constructor', 'CMS copy'), 'CMS copy')
})
