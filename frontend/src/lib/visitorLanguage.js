import translations, { visitorCodes, localeLoaders } from '../locales/publicCatalog.js'

const FALLBACK = 'tr'

export function normalizeLanguage(value) {
  return visitorCodes.includes(value) ? value : FALLBACK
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
  // Each public URL has one Turkish first view. Keep its text and metadata
  // stable on hydration regardless of the device locale.
  return FALLBACK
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
