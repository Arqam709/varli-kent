import { useEffect } from 'react'
import { SITE_URL } from './serviceMeta.js'
import translations from '../locales/publicCatalog.js'

// Keep the legacy English fallback for callers with an unknown language.
const DEFAULT_TITLE = 'Varlı Kent | Architecture, Interior Design and Renovation'
const DEFAULT_DESC = "Varlı Kent provides architectural design, interiors, renovation and urban renewal services in Beylikdüzü and Büyükçekmece, Istanbul."
const locales = { tr: 'tr_TR', en: 'en_US', de: 'de_DE', ar: 'ar_SA', ru: 'ru_RU', ur: 'ur_PK', es: 'es_ES', zh: 'zh_CN', ja: 'ja_JP' }
const DEFAULT_IMAGE = 'https://www.varlikent.com/og-image.jpg'
export { SITE_URL }

/*
 * The site-wide title and description in a language — what a page gets for
 * whichever of the two it does not supply, and what the tab title returns to
 * when a page with its own metadata is left.
 *
 * Read from the catalogue by language code rather than through useLanguage(),
 * so this module stays importable by the Node tests that exercise setJsonLd.
 */
export const siteMeta = (language) => ({
  title: translations[language]?.seo?.siteTitle || DEFAULT_TITLE,
  description: translations[language]?.seoDescriptions?.site || DEFAULT_DESC,
})

const setMeta = (name, content, attr = 'name') => {
  let el = document.querySelector(`meta[${attr}="${name}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, name)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

const setCanonical = (path) => {
  let el = document.querySelector('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', `${SITE_URL}${path}`)
}

/*
 * JSON-LD structured data. Transplanted from the donor.
 *
 * A single element, addressed by a fixed id, so navigating between two
 * property pages REPLACES the block rather than appending a second one — and
 * a page that passes no jsonLd removes it, so structured data for property A
 * cannot survive onto property B or onto a 404.
 *
 * ── Injection ─────────────────────────────────────────────────────────────
 * `textContent` (the donor's choice, kept) is already safe: assigning it
 * creates a text node, and the HTML parser is not re-run over a script
 * element's contents, so an admin-entered "</script>" in a property title
 * cannot close the tag and open a new one.
 *
 * The `<` escaping added below is belt-and-braces for the case that safety
 * argument stops holding — if this object is ever written through innerHTML
 * or serialised into server-rendered markup, textContent's protection is
 * gone and the escape is what still prevents a breakout. < is a valid
 * JSON escape, so consumers parse an identical object either way.
 */
export const JSONLD_ID = 'vk-page-jsonld'

export const serializeJsonLd = (data) => JSON.stringify(data).replace(/</g, '\\u003c')

export const setJsonLd = (data, targetDocument = document) => {
  let el = targetDocument.getElementById(JSONLD_ID)

  if (!data) {
    if (el) el.remove()
    return
  }

  if (!el) {
    el = targetDocument.createElement('script')
    el.type = 'application/ld+json'
    el.id = JSONLD_ID
    targetDocument.head.appendChild(el)
  }

  el.textContent = serializeJsonLd(data)
}

/*
 * `noindex` is for the signed-in and account screens (login, register,
 * settings, favourites, password reset). They still get a translated tab title
 * and description, but tell crawlers to stay out — the same routes robots.txt
 * already disallows.
 */
const useSeo = ({ title, description, image, path, type = 'website', jsonLd, language, noindex = false } = {}) => {
  useEffect(() => {
    const site = siteMeta(language)
    const t = !title ? site.title
      : path === '/' ? `Varlı Kent | ${title}` : `${title} | Varlı Kent`
    const d = description || site.description
    const img = image || DEFAULT_IMAGE

    document.title = t

    setMeta('description', d)
    setMeta('robots', noindex ? 'noindex, nofollow' : 'index, follow')

    setMeta('og:locale', locales[language] || locales.en, 'property')
    setMeta('og:title', t, 'property')
    setMeta('og:description', d, 'property')
    setMeta('og:image', img, 'property')
    // The JPEG dimensions in index.html only describe the default image.
    for (const [key, value] of [['type', 'image/jpeg'], ['width', '1672'], ['height', '941']]) {
      if (img === DEFAULT_IMAGE) setMeta('og:image:' + key, value, 'property')
      else document.querySelector(`meta[property="og:image:${key}"]`)?.remove()
    }
    setMeta('og:type', type, 'property')
    if (path) setMeta('og:url', `${SITE_URL}${path}`, 'property')
    else document.querySelector('meta[property="og:url"]')?.remove()

    setMeta('twitter:card', 'summary_large_image')
    setMeta('twitter:title', t)
    setMeta('twitter:description', d)
    setMeta('twitter:image', img)

    if (path) setCanonical(path)
    else document.querySelector('link[rel="canonical"]')?.remove()

    setJsonLd(jsonLd)

    return () => {
      document.title = site.title
      // Removed on unmount as well as on a null jsonLd, so leaving a property
      // page never leaves that property's structured data behind on the next
      // page the visitor opens.
      setJsonLd(null)
    }
  }, [title, description, image, path, type, jsonLd, language, noindex])
}

export default useSeo
