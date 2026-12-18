import { createContext, useContext, useState, useLayoutEffect } from 'react'
import translations from '../locales/publicCatalog.js'
import { initialLanguage, normalizeLanguage } from '../lib/visitorLanguage.js'

const LanguageContext = createContext(null)

export const LanguageProvider = ({ children }) => {
  // Selection is distinct from the browser default even if a visitor clicks
  // the same language that was detected for their first visit.
  const [{ language, explicit }, select] = useState(() => ({
    language: initialLanguage(),
    explicit: false,
  }))

  useLayoutEffect(() => {
    document.documentElement.setAttribute('lang', language)
    document.documentElement.setAttribute('dir', ['ar', 'ur'].includes(language) ? 'rtl' : 'ltr')
    try {
      localStorage.setItem('vk_lang', language)
      if (explicit) localStorage.setItem('vk_lang_explicit', '1')
      localStorage.setItem('vk_lang_default_migrated', '1')
    } catch {
      // Storage is optional. The current tab still follows the selection.
    }
  }, [language, explicit])

  const setLanguage = next => select({ language: normalizeLanguage(next), explicit: true })
  const t = translations[language] || translations.en

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components -- preserve the existing shared context and hook import.
export const useLanguage = () => {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider')
  return ctx
}
