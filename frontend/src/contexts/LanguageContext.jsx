import { createContext, useContext, useState, useLayoutEffect, useEffect } from 'react'
import { toast } from 'react-toastify'
import translations from '../locales/publicCatalog.js'
import { initialLanguage, normalizeLanguage, loadLanguage } from '../lib/visitorLanguage.js'

const LanguageContext = createContext(null)
const languageUnavailable = {
  tr: 'Dil yüklenemedi. Lütfen tekrar deneyin.',
  en: 'Could not load the language. Please try again.',
  de: 'Die Sprache konnte nicht geladen werden. Bitte versuche es erneut.',
  es: 'No se pudo cargar el idioma. Vuelve a intentarlo.',
  ar: 'تعذر تحميل اللغة. يرجى المحاولة لاحقًا.',
  ru: 'Не удалось загрузить язык. Попробуйте ещё раз.',
  ja: '言語を読み込めませんでした。もう一度お試しください。',
  zh: '无法加载语言，请重试。',
  ur: 'زبان لوڈ نہیں ہو سکی۔ دوبارہ کوشش کریں۔',
}

export const LanguageProvider = ({ children }) => {
  // Selection is distinct from the browser default even if a visitor clicks
  // the same language that was detected for their first visit.
  const [request, select] = useState(() => ({ language: initialLanguage(), explicit: false }))
  const [current, show] = useState(() => translations[request.language] ? request : null)
  const { language, explicit } = current || { language: 'tr', explicit: false }

  // Keep the current page usable during a language change. A slow import
  // cannot overwrite a later selection or a saved preference on failure.
  useEffect(() => {
    if (current === request) return
    let active = true
    loadLanguage(request.language).then(() => {
      if (active) show(request)
    }).catch(() => {
      if (active && request.explicit) toast.error(languageUnavailable[language])
    })
    return () => { active = false }
  }, [request, current, language])

  useLayoutEffect(() => {
    document.documentElement.setAttribute('lang', language)
    document.documentElement.setAttribute('dir', ['ar', 'ur'].includes(language) ? 'rtl' : 'ltr')
    if (!current) return
    try {
      localStorage.setItem('vk_lang', language)
      if (explicit) localStorage.setItem('vk_lang_explicit', '1')
      localStorage.setItem('vk_lang_default_migrated', '1')
    } catch {
      // Storage is optional. The current tab still follows the selection.
    }
  }, [language, explicit, current])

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
