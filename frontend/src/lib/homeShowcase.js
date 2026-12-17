import { localizedText } from './localizedText.js'

const galleries = [
  ['architecture', 'architecture'],
  ['interior', 'interior-design'],
  ['renovation', 'renovation'],
  ['construction', 'construction'],
]

// A page may be hidden separately from the global showroom setting. The
// gallery endpoint itself only filters individual entries.
export async function loadGalleries(get, enabled, signal) {
  if (!enabled) return []
  const groups = await Promise.all(galleries.map(async ([key, page]) => {
    if (enabled[key] === false || signal.aborted) return []
    try {
      const { data } = await get('/page-content/' + page, { signal })
      if (!data || data.success === false || data.sections?.showroom === false || signal.aborted) return []
      const result = await get('/showroom/' + key, { signal })
      const images = result.data?.images
      if (!Array.isArray(images)) return []
      return images.filter(item => item?.visible !== false && typeof item?.url === 'string' && item.url.trim())
        .map(item => ({ ...item, service: key }))
    } catch {
      // One unavailable showroom should not take down the other three.
      return []
    }
  }))
  if (signal.aborted) return []
  // Start with one item from each service in panel order.
  const ordered = groups.flatMap(group => group.slice(0, 1)).concat(groups.flatMap(group => group.slice(1)))
  const unique = new Map()
  for (const item of ordered) if (!unique.has(item.url)) unique.set(item.url, item)
  return Array.from(unique.values())
}

export function projectInfo(item, language, fallback) {
  const title = localizedText(item.title, language)
  const caption = localizedText(item.caption, language)
  return {
    title: title || caption || fallback,
    caption: title && title !== caption ? caption : '',
    detail: localizedText(item.detailText, language),
    video: /\/video\/|\.(mp4|mov|webm|avi)(?:[?#]|$)/i.test(item.url),
  }
}

export function isListingPlatform(partner) {
  const label = [partner.name, partner.link].join(' ').toLowerCase().replace(/[\s.-]/g, '')
  return /sahibinden|hepsiemlak|emlakjet/.test(label)
}

// The initial settings and a freshly seeded database can contain demo contacts.
export function homeContacts(settings) {
  if (!settings?._id) return {}
  const normalize = value => {
    const digits = String(value || '').replace(/\D/g, '').replace(/^00/, '')
    return digits.replace(/^0?([2345]\d{9})$/, '90$1')
  }
  const phone = normalize(settings.phone)
  const whatsapp = normalize(settings.whatsapp)
  const dialable = digits => /^[1-9]\d{7,14}$/.test(digits) && digits !== '905301234567'
  const map = settings.mapsUrl
  return {
    tel: dialable(phone) ? 'tel:+' + phone : null,
    wa: dialable(whatsapp) ? 'https://wa.me/' + whatsapp : null,
    map: /^https:\/\//i.test(map) && !map.includes('Levent+Besiktas') ? map : null,
  }
}
