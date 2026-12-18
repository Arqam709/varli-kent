import { companyValues } from '../lib/companyProfiles.js'
import shared from './translations.js'
import { extraLanguages } from './extraLanguages.js'
import { siteDocuments } from '../lib/siteDocuments.js'

// Interface and CMS languages evolve separately. Keep the server's existing
// language keys, including legacy Urdu, intact for stored records and clients.
export const visitorLanguages = [
  ['tr', 'Türkçe'], ['en', 'English'], ['de', 'Deutsch'], ['ar', 'العربية'],
  ['es', 'Español'], ['ru', 'Русский'], ['zh', '中文'], ['ja', '日本語'],
]
export const visitorCodes = visitorLanguages.map(([code]) => code)
const catalog = { ...shared, ...extraLanguages(shared.en) }
for (const [code, copy] of Object.entries(catalog)) {
  const privacyPolicy = {
    ...copy.privacyPolicy,
    sections: copy.privacyPolicy.sections.map(section => ({
      ...section, body: section.body.replace(/info@varlikent\.com/gi, 'varlikent@gmail.com'),
    })),
  }
  const { location, summary } = companyValues(code)
  const aboutPage = visitorCodes.includes(code)
    ? { ...copy.aboutPage, heroLabel: location, heroSubtext: summary }
    : copy.aboutPage
  catalog[code] = { ...copy, aboutPage, privacyPolicy, documents: siteDocuments(code, privacyPolicy) }
}
export default catalog
