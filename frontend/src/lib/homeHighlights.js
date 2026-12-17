// These service examples are separate from published showroom projects.
const covers = [
  ['architectural', 'architecture'],
  ['visualization', 'interior'],
  ['kitchen', 'renovation'],
  ['valuation', 'realestate'],
  ['renewal', 'construction'],
  ['facade', 'architecture'],
]

export function serviceHighlights(t) {
  return covers.map(([intent, service], tile) => {
    const { title, detail } = t.highlights.items[tile]
    const cover = intent === 'architectural' ? '/images/serviceCovers.webp' : '/images/' + intent + '.webp'
    return { cover, url: 'service:' + intent, tile, intent, service, title, detailText: detail }
  })
}
