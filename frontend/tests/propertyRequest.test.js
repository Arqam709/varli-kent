import assert from 'node:assert/strict'
import test from 'node:test'
import catalog, { visitorCodes } from '../src/locales/publicCatalog.js'
import { propertySearchSummary } from '../src/lib/propertyRequest.js'
import { propertyFilterCopy } from '../src/lib/propertyFilters.js'
import { whatsAppUrl } from '../src/lib/whatsApp.js'

const summary = (query, language = 'tr') => propertySearchSummary(query, language, catalog[language])

test('rental search carries the district, category, rooms and budget, with no invented currency', () => {
  const query = new URLSearchParams({ listingType: 'Rent', district: 'Beylikdüzü', category: 'homes', rooms: '3+1', maxPrice: '50000' })
  const draft = summary(query)
  assert.equal(draft, 'İlçe: Beylikdüzü\nKategori: Konut\nOda Sayısı: 3+1\nFiyat aralığı: En çok 50.000')
  const link = new URL(whatsAppUrl({ _id: 'test', whatsapp: '0533 555 99 00' }, 'Kiralama', draft))
  assert.deepEqual([...link.searchParams], [['text', 'Kiralama\n' + draft]])
  assert.equal(query.get('rooms'), '3+1')
})

test('a search adds no invented preferences or unrelated data from a shared link', () => {
  assert.equal(summary(''), '')
  assert.equal(summary('listingType=Sale'), '')
  assert.equal(summary('district=Now%0Aelsewhere&maxPrice=NaN&rooms=free&category=constructor&heating=__proto__&propertyType=no&phone=123&name=somebody&message=hello'), '')
  assert.equal(summary('category=land&propertyType=Villa&minSqm=150&rooms=3%2B1&pool=true&maxFee=50'), 'Kategori: Arsa\nArsa alanı (m²): En az 150')
})

test('both range limits, zero, repeated choices and explicit no are carried correctly', () => {
  const draft = summary('minFee=0&maxFee=1550.50&floor=0&nearbyTransport=Bus&nearbyTransport=Metro&nearbyTransport=Bus&furnished=false&sauna=false')
  assert.equal(draft, 'Aylık aidat (TL): 0 – 1.550,5\nKat no.: 0\nYakın Ulaşım: Metro, Otobüs\nSauna: Yok')
})

test('search criteria reuse filter and property labels in every public locale and Urdu fallback', () => {
  for (const language of new Set([...visitorCodes, 'ur'])) {
    const t = catalog[language]
    const copy = propertyFilterCopy(language)
    const draft = summary('category=homes&propertyType=Apartment&rooms=Studio+%281%2B0%29&heating=Central&sauna=false', language)
    const options = t.adminPages.properties
    assert.equal(draft, [
      copy.category + ': ' + copy.tabs.homes,
      t.propertiesPage.propertyType + ': ' + t.enums.propertyType.Apartment,
      t.propertiesPage.rooms + ': ' + copy.studio,
      t.propertiesPage.heating + ': ' + options.heatingOptions.Central,
      options.amenityOptions.sauna + ': ' + t.propertiesPage.no,
    ].join('\n'))
  }
})
