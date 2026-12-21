import { noteSource } from './enquirySource.js'
import { homeContacts } from './homeShowcase.js'
import { enquiryCopy } from './enquiry.js'
import { homeUI } from './homeUI.js'

const services = {
  '/architecture': 'architecture',
  '/interior-design': 'interior',
  '/renovation': 'renovation',
  '/construction': 'construction',
}

// An allowlist avoids duplicating direct contacts on the office and listing
// pages and keeps this launcher out of account, admin and private screens.
export function publicWhatsApp(settings, language, pathname, labels) {
  const route = pathname.replace(/\/+$/, '') || '/'
  const copy = enquiryCopy[language] || enquiryCopy.en
  if (route === '/kentsel-donusum-kat-karsiligi') {
    return whatsAppUrl(settings, '', homeUI(language).renewalMessage)
  }
  if (route === '/properties') {
    return whatsAppUrl(settings, '', homeUI(language).realEstateMessage)
  }
  const service = services[route]
  if (!service && !['/', '/team', '/about'].includes(route)) return ''
  return whatsAppUrl(settings, labels[service]?.label, copy.message)
}

// Only the chosen topic and the message, never name/email/phone form values.
export function whatsAppUrl(settings, topic, message) {
  const { wa } = homeContacts(settings)
  if (!wa) return ''
  const url = new URL(wa)
  url.searchParams.set('text', noteSource([topic, message].filter(Boolean).join('\n').trim()))
  return url.href
}
