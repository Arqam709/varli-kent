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

// Confirmed public contact channels for the Gürpınar office. The initial
// settings and a freshly seeded database can both contain demo contacts.
const officeAddress = 'Gürpınar Mahallesi, Tevfik Fikret Caddesi, Violet Sitesi, C Blok No: 20C, Beylikdüzü / İstanbul'
const officeMap = 'https://www.google.com/maps/search/?api=1&query=Varl%C4%B1%20Kent%20G%C3%BCrp%C4%B1nar&query_place_id=ChIJZ9vYy0ZftRQR76JEZiSTvF0'
const officeLine = '905331664910'
const hours = { weekdays: '09:00 – 19:00', saturday: '10:00 – 18:00', sunday: '10:00 – 18:00' }

function contactNumber(value) {
  const input = String(value ?? '').trim()
  if (!/^\+?[\d\s().-]+$/.test(input)) return officeLine
  const digits = input.replace(/\D/g, '').replace(/^00/, '')
    .replace(/^900([2345]\d{9})$/, '90$1')
    .replace(/^0?([2345]\d{9})$/, '90$1')
  return /^[1-9]\d{7,14}$/.test(digits) && digits !== '905301234567' ? digits : officeLine
}

export function homeContacts(settings) {
  const saved = settings?._id ? settings : {}
  const phone = contactNumber(saved.phone)
  const address = String(saved.address || '').trim()
  const email = String(saved.email || '').trim()
  const map = String(saved.mapsUrl || '').trim()
  return {
    phone: '+' + phone.replace(/^90(\d{3})(\d{3})(\d{2})(\d{2})$/, '90 $1 $2 $3 $4'),
    tel: 'tel:+' + phone,
    wa: 'https://wa.me/' + contactNumber(saved.whatsapp),
    email: /^[^\s@?#]+@[^\s@?#]+\.[^\s@?#]+$/.test(email) && !/^info@varlikent\.com$/i.test(email) ? email : 'varlikent@gmail.com',
    address: address && !/Nispetiye.*Levent|^Gürpınar,? Beylikdüzü/i.test(address) ? address : officeAddress,
    map: /^https:\/\/\S+$/i.test(map) && !/Levent.*Be(?:s|ş|%C5%9F)ikta/i.test(map) ? map : (!address || /Nispetiye.*Levent|Gürpınar/i.test(address) ? officeMap : null),
    hours,
  }
}
