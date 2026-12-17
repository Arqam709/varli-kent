// The order matches the two-column cover sheet. Each tile has a dedicated
// quote intent and links to an existing page. These are service examples,
// kept separate from real projects published through the showroom.
const covers = [
  ['architectural', 'architecture'],
  ['visualization', 'interior'],
  ['kitchen', 'renovation'],
  ['valuation', 'realestate'],
  ['renewal', 'construction'],
  ['turnkey', 'construction'],
]

export function serviceHighlights(t) {
  return covers.map(([intent, service], tile) => {
    const { title, detail } = t.highlights.items[tile]
    return { url: 'service:' + intent, tile, intent, service, title, detailText: detail }
  })
}
