import { companyValues } from '../lib/companyProfiles.js'
import shared from './translations.js'
import { extraLanguages } from './extraLanguages.js'
import { siteDocuments } from '../lib/siteDocuments.js'

// Interface and CMS languages evolve separately. Keep the server's existing
// language keys intact for stored records and clients. Urdu stays selectable.
export const visitorLanguages = [
  ['tr', 'Türkçe'], ['en', 'English'], ['de', 'Deutsch'], ['ar', 'العربية'],
  ['es', 'Español'], ['ru', 'Русский'], ['zh', '中文'], ['ja', '日本語'], ['ur', 'اردو'],
]
export const visitorCodes = visitorLanguages.map(([code]) => code)
const catalog = { ...shared, ...extraLanguages(shared.en) }
for (const [code, copy] of Object.entries(catalog)) {
  const { location, summary } = companyValues(code)
  // Preserve the separate Urdu introduction used on the About page.
  const aboutPage = visitorCodes.includes(code) && code !== 'ur'
    ? { ...copy.aboutPage, heroLabel: location, heroSubtext: summary }
    : copy.aboutPage
  catalog[code] = { ...copy, aboutPage, ...siteDocuments(code, copy.privacyPolicy) }
}
// Keep field names and saved filters identical across the public and admin UIs.
const tr = catalog.tr
const land = { coefficient: 'İmar katsayısı (emsal)' }
const nearbyTransport = 'Yakındaki ulaşım seçenekleri'
catalog.tr = {
  ...tr,
  hero: { ...tr.hero, ctaSecondary: 'İlanları gör' },
  contactPage: {
    ...tr.contactPage,
    interestLabel: 'Hangi konuda bilgi almak istiyorsunuz?',
    namePlaceholder: 'Adınız ve soyadınız',
  },
  propertiesPage: {
    ...tr.propertiesPage, ...land, nearbyTransport, sectionTransport: nearbyTransport,
    sectionWellness: 'Havuz, sauna ve diğer olanaklar',
    floor: 'Kat bilgileri', floorNo: 'Bulunduğu kat', totalFloors: 'Kat sayısı',
    grossArea: 'Brüt alan (m²)',
  },
  propertyDetails: {
    ...tr.propertyDetails, ...land, nearbyTransport,
    virtualTourAvailable: 'Bu ilan için sanal tur var. Randevu almak için danışmanla iletişime geçin.',
  },
  adminPages: {
    ...tr.adminPages,
    properties: { ...tr.adminPages.properties, ...land, sectionTransport: nearbyTransport },
  },
}
export default catalog

// In a production bundle the languageChunks plugin supplies imports here.
export const localeLoaders = {}
