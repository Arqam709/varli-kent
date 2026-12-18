import test from 'node:test'
import { propertyForDisplay } from '../src/lib/enumLabels.js'
import assert from 'node:assert/strict'
import {
  listingCategory, listingFee, listingFieldAllowed, listingInSelection, listingSearch, propertyFilterCopy,
} from '../src/lib/propertyFilters.js'

test('catalogue groups retain the 12 canonical property types', () => {
  for (const [type, category] of Object.entries({
    Apartment: 'homes', Villa: 'homes', Penthouse: 'homes', Duplex: 'homes', Studio: 'homes',
    Office: 'business', Commercial: 'business', Shop: 'business', Warehouse: 'business',
    Hotel: 'business', Land: 'land', Farm: 'land',
  })) {
    assert.equal(listingCategory(type), category)
    assert.ok(listingInSelection({propertyType:type}, category, '', ''))
  }
  assert.equal(listingInSelection({propertyType:'Land'}, 'homes', '', ''), false)
  assert.ok(listingInSelection({propertyType:'FutureType'}, '', '', ''))
})

test('app deep links and repeated filters survive a category switch', () => {
  const old = new URLSearchParams('listingType=Rent&rooms=3%2B1&propertyType=Villa&floor=2&minFee=150&maxFee=450&pool=true&district=Beylikd%C3%BCz%C3%BC&nearbyTransport=Metro&nearbyTransport=Bus')
  const land = listingSearch(old, 'land')
  assert.equal(land.get('listingType'), 'Rent')
  assert.deepEqual(land.getAll('nearbyTransport'), ['Metro', 'Bus'])
  assert.equal(land.get('district'), 'Beylikdüzü')
  assert.ok(!land.has('rooms') && !land.has('floor') && !land.has('propertyType') && !land.has('pool') && !land.has('maxFee') && !land.has('minFee'))
  assert.equal(listingSearch(old).toString(), old.toString())
  const commercial = listingSearch(old, 'business')
  assert.equal(commercial.get('floor'), '2')
  assert.ok(!commercial.has('pool') && !commercial.has('propertyType'))
  assert.ok(listingFieldAllowed('business','basement'))
  assert.ok(!listingFieldAllowed('homes','minCoefficient'))
  assert.equal(listingSearch(old,'__proto__').has('category'), false)
})

test('monthly fee filters require a known amount, handle zero, accept only explicit TRY fees', () => {
  const flat = {description: {sourceLang:'tr', tr:'Daire\nAidat: 1.250,50 TL\nSalon', en:'Monthly dues: 100 USD'}}
  assert.equal(listingFee(flat),1250.5)
  assert.ok(listingInSelection(flat, '', '1250', '1251'))
  assert.ok(!listingInSelection(flat, '', '', '1250'))
  assert.ok(!listingInSelection({description:'Aidat: 300 USD'}, '', '', '500'))
  assert.ok(listingInSelection({monthlyFee:0}, '', '', '0'))
  assert.ok(!listingInSelection({}, '', '0', '100'))
  assert.equal(listingFee({description:'Aidat: ₺0'}), 0)
  assert.equal(listingFee({description:'AYLIK AİDAT: 1.250 TL'}), 1250)
  assert.equal(listingFee({description:'Aidat:\n2500 TL'}), null)
  assert.equal(listingFee({description:'2+1 toplu konut, 34.000 TL'}), null)
})

test('requested language set provides localized tabs and correct headings', () => {
  const titles = new Set()
  for (const locale of ['tr','en','de','ar','ru','es','zh','ja']) {
    const copy=propertyFilterCopy(locale, 'Parcel label')
    assert.equal(copy.tabs.land, 'Parcel label')
    titles.add(copy.heading)
    assert.deepEqual(Object.keys(copy.tabs),['','homes','business','land'])
    assert.ok(copy.fee && copy.price && copy.parcel)
  }
  assert.equal(titles.size,8)
  assert.equal(propertyFilterCopy('tr').heading,'Satılık ve kiralık ilanlar')
})

test('imported generic headings are localized without changing the server listing or custom editorial titles', () => {
  const listing = Object.freeze({ propertyType:'Apartment', listingType:'Sale', rooms:'5+2',
    title:'Apartment for Sale', address:'Pınartepe Neighborhood', description:'Original copy' })
  const custom = { ...listing, title:'Pınartepe Bahçe Katı' }
  assert.equal(propertyForDisplay(listing, 'tr').title, 'Pınartepe · 5+2 · Satılık Daire')
  assert.equal(propertyForDisplay(listing, 'tr').address, 'Pınartepe Mahallesi')
  for (const language of ['tr','en','de','es','ar','zh','ja','ru']) {
    const result = propertyForDisplay(listing, language)
    assert.match(result.title, /^Pınartepe · 5\+2 · .+/)
    assert.equal(result.description, listing.description)
    assert.equal(result.propertyType, 'Apartment')
    assert.equal(result.listingType, 'Sale')
    assert.equal(propertyForDisplay(custom, language), custom)
  }
  assert.equal(propertyForDisplay(null, 'en'),null)
  assert.equal(listing.title, 'Apartment for Sale')
})
