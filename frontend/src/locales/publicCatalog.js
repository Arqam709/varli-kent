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
  // The company copy has no Urdu version; Urdu keeps its catalogue text.
  const aboutPage = visitorCodes.includes(code) && code !== 'ur'
    ? { ...copy.aboutPage, heroLabel: location, heroSubtext: summary }
    : copy.aboutPage
  catalog[code] = { ...copy, aboutPage, ...siteDocuments(code, copy.privacyPolicy) }
}
export default catalog

// In a production bundle the languageChunks plugin supplies imports here.
export const localeLoaders = {}
