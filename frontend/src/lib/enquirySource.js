// A hint for the office, not proof of a conversion. Keep only one boolean for
// this document's lifetime. Never store, display or forward a URL or click ID.
export function isGoogleAdLink(search) {
  const params = new URLSearchParams(search)
  const source = params.get('utm_source')?.trim().toLowerCase()
  const medium = params.get('utm_medium')?.trim().toLowerCase()
  if (source && source !== 'google') return false
  if (source === 'google' && ['cpc', 'ppc', 'paidsearch', 'paid_search'].includes(medium)) return true
  return ['gclid', 'wbraid', 'gbraid'].some(key => Boolean(params.get(key)?.trim()))
}

const paidVisit = typeof window !== 'undefined' && isGoogleAdLink(window.location?.search)
const sourceNote = '[Google Ads]'

export function noteSource(text, paid = paidVisit) {
  if (!paid || !text || text.endsWith(sourceNote)) return text
  return text + '\n\n' + sourceNote
}
