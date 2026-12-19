import { PROPERTY_TYPES, propertyTypeLabel } from './enumLabels.js'
import { listingSearch, propertyFilterCopy } from './propertyFilters.js'

export const ROOM_OPTIONS = [
  'Studio (1+0)','1+1','1.5+1','2+0','2+1','2.5+1','2+2',
  '3+0','3+1','3.5+1','3+2','3+3',
  '4+0','4+1','4.5+1','4.5+2','4+2','4+3','4+4',
  '5+1','5.5+1','5+2','5+3','5+4',
  '6+1','6+2','6.5+1','6+3','6+4',
  '7+1','7+2','7+3',
  '8+1','8+2','8+3','8+4',
  '9+1','9+2','9+3','9+4','9+5','9+6',
  '10+1','10+2','Out of 10',
]

export function roomLabel(value, copy) {
  return value === 'Studio (1+0)' ? copy.studio : value === 'Out of 10' ? copy.large : value
}

// The editable message contains only recognised, visible search criteria.
// Never forward a raw query string, unrelated URL parameters or contact fields.
export function propertySearchSummary(query, language, t) {
  if (!query) return ''
  const params = listingSearch(new URLSearchParams(query))
  const pp = t.propertiesPage
  const options = t.adminPages?.properties || {}
  const copy = propertyFilterCopy(language, propertyTypeLabel('Land', language))
  const category = params.get('category')
  const type = params.get('propertyType')
  const rooms = params.get('rooms')
  const district = params.get('district')?.trim()
  const lines = []
  const add = (label, value) => { if (label && value) lines.push(label + ': ' + value) }

  if (district && /^[\p{L}\p{M}][\p{L}\p{M}\d '’.-]{0,79}$/u.test(district)) add(pp.district, district)
  if (category) add(copy.category, copy.tabs[category])
  if (PROPERTY_TYPES.includes(type)) add(pp.propertyType, propertyTypeLabel(type, language))
  if (ROOM_OPTIONS.includes(rooms)) add(pp.rooms, roomLabel(rooms, copy))

  const format = new Intl.NumberFormat(language, { maximumFractionDigits: 2 })
  const amount = key => {
    const value = params.get(key)
    return /^\d{1,15}(?:\.\d{1,2})?$/.test(value) ? format.format(Number(value)) : ''
  }
  const range = (suffix, label) => {
    const min = amount('min' + suffix)
    const max = amount('max' + suffix)
    if (min && max) add(label, min + ' – ' + max)
    else if (min || max) add(label, (min ? pp.min : pp.max) + ' ' + (min || max))
  }
  // Listings can use different currencies. Only the monthly dues filter specifies TRY.
  range('Price', copy.price)
  range('Fee', copy.fee)
  range('Sqm', category === 'land' ? copy.parcel : pp.grossArea)
  range('NetSqm', pp.netArea)
  range('OpenArea', pp.openArea)
  range('Coefficient', pp.coefficient)
  add(pp.floorNo, amount('floor'))
  add(pp.totalFloors, amount('totalFloors'))
  if (/^[1-5]$/.test(params.get('baths'))) add(pp.baths, params.get('baths'))

  for (const [key, labels] of [
    ['heating', options.heatingOptions], ['parking', options.parkingOptions],
    ['buildingAge', options.buildingAgeOptions], ['floorLocation', options.floorLocationOptions],
    ['kitchenType', options.kitchenOptions], ['usageStatus', options.usageStatusOptions],
    ['titleDeedStatus', options.titleDeedOptions], ['nearbyTransport', options.transportOptions],
  ]) {
    const selected = new Set(params.getAll(key))
    add(pp[key], Object.entries(labels || {}).filter(([value]) => selected.has(value)).map(([, label]) => label).join(', '))
  }
  for (const [key, label] of Object.entries(options.amenityOptions || {})) {
    const value = params.get(key)
    if (value === 'true') add(label, pp.yes)
    if (value === 'false' && !['furnished', 'balcony', 'elevator', 'pool', 'garden'].includes(key)) add(label, pp.no)
  }
  const tour = params.get('hasVirtualTour')
  if (tour === 'true' || tour === 'false') add(pp.hasVirtualTour, tour === 'true' ? pp.yes : pp.no)
  const days = params.get('listedSince')
  if (['1', '3', '7', '15', '30'].includes(days)) add(pp.listedSince, pp['last' + days + 'Days'])
  return lines.join('\n')
}
