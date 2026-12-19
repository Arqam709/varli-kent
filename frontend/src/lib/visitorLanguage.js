import translations, { visitorCodes, localeLoaders } from '../locales/publicCatalog.js'

const FALLBACK = 'tr'

// Urdu remains a supported saved preference for older clients. It is not
// an automatic choice or a ninth entry in the public menu.
export function normalizeLanguage(value) {
  return visitorCodes.includes(value) || value === 'ur' ? value : FALLBACK
}

function supportedLocale(tag) {
  if (typeof tag !== 'string' || !tag.trim()) return undefined
  try {
    const [code] = Intl.getCanonicalLocales(tag.trim())[0].split('-')
    return visitorCodes.includes(code) ? code : undefined
  } catch {
    // A malformed preference should not hide the next usable browser locale.
    return undefined
  }
}

function detectLanguage(browser) {
  for (const key of ['languages', 'language']) {
    let preference
    try {
      preference = browser?.navigator?.[key]
    } catch {
      continue
    }
    const tags = Array.isArray(preference) ? preference : [preference]
    for (const tag of tags) {
      const match = supportedLocale(tag)
      if (match) return match
    }
  }
  return FALLBACK
}

// Read-only during render. StrictMode may run this initializer twice before
// committing the first frame. Only a committed selection completes migration.
export function initialLanguage(browser = typeof window === 'undefined' ? null : window) {
  try {
    const storage = browser?.localStorage
    const stored = storage?.getItem('vk_lang')
    if (stored != null) {
      // Older releases automatically persisted English without a user click.
      // Keep the original one-time reset for those records only.
      if (stored === 'en' && !storage.getItem('vk_lang_explicit') &&
          !storage.getItem('vk_lang_default_migrated')) return FALLBACK
      return normalizeLanguage(stored)
    }
  } catch {
    // The browser may expose storage but deny access to it.
  }
  return detectLanguage(browser)
}

export async function loadLanguage(code) {
  if (translations[code]) return
  const { default: copy } = await localeLoaders[code]()
  translations[code] = copy
}

// The content editor compares saved fields with their original language
// side by side. Load its dictionaries before computing those comparisons.
export const prepareEditorLanguages = () =>
  Promise.all(['en', 'tr', 'ar', 'de', 'ru', 'ur'].map(loadLanguage))
