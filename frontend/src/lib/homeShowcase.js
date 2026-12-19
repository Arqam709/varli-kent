import { galleryText } from './galleryCopy.js'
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
      const visible = images.filter(item => item?.visible !== false && typeof item?.url === 'string' && item.url.trim())
      return visible.map(item => ({ ...item, service: key }))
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
  const title = galleryText(item.title, language, localizedText(item.title, language))
  const caption = galleryText(item.caption, language, localizedText(item.caption, language))
  return {
    title: title || caption || fallback,
    caption: title && title !== caption ? caption : '',
    detail: galleryText(item.detailText, language, localizedText(item.detailText, language)),
    video: /\/video\/|\.(mp4|mov|webm|avi)(?:[?#]|$)/i.test(item.url),
  }
}

export function isListingPlatform(partner) {
  const label = [partner.name, partner.link].join(' ').toLowerCase().replace(/[\s.-]/g, '')
  return /sahibinden|hepsiemlak|emlakjet/.test(label)
}

// Contact details come only from the admin's Site Settings. A missing or
// invalid channel is omitted rather than replaced. Opening hours are not an
// admin setting; they stay the production schedule until the business
// confirms a change (see BUSINESS_REVIEW.md).
const hours = { weekdays: '09:00 – 18:00', saturday: '10:00 – 15:00', sunday: null }

function contactNumber(value) {
  const input = String(value ?? '').trim()
  if (!/^\+?[\d\s().-]+$/.test(input)) return ''
  const digits = input.replace(/\D/g, '').replace(/^00/, '')
    .replace(/^900([2345]\d{9})$/, '90$1')
    .replace(/^0?([2345]\d{9})$/, '90$1')
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : ''
}

export function homeContacts(settings) {
  const saved = settings?._id ? settings : {}
  const phone = contactNumber(saved.phone)
  const whatsapp = contactNumber(saved.whatsapp)
  const email = String(saved.email || '').trim()
  const map = String(saved.mapsUrl || '').trim()
  return {
    phone: phone && '+' + phone.replace(/^90(\d{3})(\d{3})(\d{2})(\d{2})$/, '90 $1 $2 $3 $4'),
    tel: phone && 'tel:+' + phone,
    wa: whatsapp && 'https://wa.me/' + whatsapp,
    email: /^[^\s@?#]+@[^\s@?#]+\.[^\s@?#]+$/.test(email) ? email : '',
    address: String(saved.address || '').trim(),
    map: /^https:\/\/\S+$/i.test(map) ? map : '',
    hours,
  }
}
