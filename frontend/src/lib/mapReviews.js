import { reviewTranslations } from './reviewTranslations.js'

// CMS records own publication, visibility, order and original text. This
// lookup only attaches an individual source and its corresponding translation.
// FNV-1a (64 bit) on the unmodified author, stars and quote detects edits.
// These keys identify the curated excerpts, not an authentication mechanism.
function reviewKey(name, rating, text) {
  const bytes = new TextEncoder().encode(JSON.stringify([name, rating, text]))
  let hash = 0xcbf29ce484222325n
  for (const byte of bytes) hash = BigInt.asUintN(64, (hash ^ BigInt(byte)) * 0x100000001b3n)
  return hash.toString(16)
}

const reviewIds = {
  '54faa341f6d60d4f': 'VMLKXLVbg9MLqnV89',
  '49ab8b5889901ae1': 'sdaCSgGMHxRMvqB29',
  '1433ec3398809067': 'BN9kBVZsziMPYrLf8',
  'caa60746fc5ea346': 'sjBW6GbN939TE9Q17',
  '2507c15be135fe54': 'RMcxJXgtkTZz29ad8',
  '2f97e7eaea652f8c': 'swTt73ojgVou84BRA',
  'c1e4fc418c1a266f': 'dn9wLnwofuTcAYhK9',
  '8895c685f01cef4d': 'pot6NLzhWayYL7eq7',
  '6fe404b2bcf292e2': 'rwyo9evum7sthqpE8',
  '50bcac3a02f293f1': '5EY5FEwkuUG5w37A9',
  '8785dfe684419fd2': '5MjonL6RKthkxvzy9',
  '5b08ab9b6dc8e070': 'Li77xWTKYT6WbEk4A',
}

const captions = {
  tr: 'Alıntı · Google Haritalar’da oku',
  en: 'Translated excerpt · Read on Google Maps',
  de: 'Übersetzter Auszug · Auf Google Maps lesen',
  ar: 'مقتطف مترجم · اقرأ المراجعة على خرائط Google',
  es: 'Fragmento traducido · Leer en Google Maps',
  ru: 'Фрагмент в переводе · Читать на Google Картах',
  zh: '译文节选 · 在 Google 地图上查看',
  ja: '翻訳・抜粋 · Google マップで読む',
  ur: 'ترجمہ شدہ اقتباس · Google Maps پر پڑھیں',
}

export function reviewCards(published, language = 'tr') {
  if (!Array.isArray(published)) return []
  return published
    .filter(r => r?.visible !== false && typeof r?.text === 'string' && r.text.trim())
    .map(({ _id, name, rating, text, role, title, avatar }) => {
      const card = { _id, name, rating, text, role, title, avatar }
      if (role !== 'Google Haritalar’dan alıntı' || typeof name !== 'string' || typeof rating !== 'number') return card
      const id = reviewIds[reviewKey(name, rating, text)]
      if (!id) return card
      const translation = reviewTranslations[language]?.[id]
      const textLanguage = translation ? language : 'tr'
      return {
        ...card, text: translation || text, textLanguage,
        sourceUrl: 'https://maps.app.goo.gl/' + id,
        sourceLabel: captions[textLanguage],
      }
    })
}
