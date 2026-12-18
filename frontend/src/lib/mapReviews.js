import { reviewTranslations } from './reviewTranslations.js'

// A hand-picked snapshot, checked on 18 December 2026. The links are to
// individual reviews on the Gürpınar profile. Keep each excerpt paired with
// its translations. No profile photos, live counts or aggregate rating.
const excerpts = [
  ['VMLKXLVbg9MLqnV89', 'Senanur B.', 5, 'Ev arama sürecimde çok yardımcı oldular. İsteklerimi dikkatle dinleyip tam istediğim gibi seçenekler sundular.'],
  ['sdaCSgGMHxRMvqB29', 'Harsh', 5, 'Onlarla iç mimari konusunda çalıştım ve gerçekten çok etkilendim. Harika bir stil anlayışları var ve fikirlerinizi dikkatle dinliyorlar.'],
  ['BN9kBVZsziMPYrLf8', 'ahmet hamza', 5, 'İlk başta tereddütlerim vardı ama gerçekten profesyonel çalışıyorlar. İletişimleri çok iyi, her aşamada bilgilendirdiler.'],
  ['sjBW6GbN939TE9Q17', 'Hilal Çağla B.', 5, 'Mimarlık ve emlak alanında kaliteli hizmet arayan herkese gönül rahatlığıyla tavsiye ederim.'],
  ['RMcxJXgtkTZz29ad8', 'Aslı Zeynep C.', 5, 'Deniz bey, gerçekten çok ilgiliydi. Teşekkürlerimi iletiyorum.'],
  ['swTt73ojgVou84BRA', 'Selin K.', 5, 'Çalışanlar inanılmaz ilgili, güler yüzlü ve yardımcıydı.'],
  ['dn9wLnwofuTcAYhK9', 'Semra', 5, 'Çalışanları tebrik ederim, Çok saygılılar hiç söz kesmediler.'],
  ['pot6NLzhWayYL7eq7', 'Abdurrahman K.', 5, 'Kuzenimin tavsiyesiyle gitmiştim çok güler yüzlü yardımcı insanlar.'],
  ['rwyo9evum7sthqpE8', 'Sıdıka B.', 5, 'Verdikleri hizmetten ailecek çok memnun kaldığımız, profesyonel bir işletme'],
  ['5EY5FEwkuUG5w37A9', 'Betül E.', 5, 'Çok ilgili ve nazikler. Teşekkür ederiz her şey için'],
  ['5MjonL6RKthkxvzy9', 'M B', 5, 'Donanımlı kadro genç dinamik yaratıcı'],
  ['Li77xWTKYT6WbEk4A', 'Birgul M.', 5, 'Hizmetlerinden Çok memnun kaldım güvenilir ve genç güler yüzlü çalışanları var.'],
]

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

const normalize = text => text.toLocaleLowerCase('tr').replace(/[\p{P}\p{S}\s]+/gu, ' ').trim()

// The CMS owns its own entries. Do not relabel them as Maps reviews, or
// re-insert an excerpt that already appears in a full published comment.
export function reviewCards(published, language) {
  if (!Array.isArray(published)) return []
  const originals = published.filter(r => r?.visible !== false && typeof r?.text === 'string' && r.text.trim())
  const seen = originals.map(r => normalize(r.text))
  const cards = []
  excerpts.forEach(([id, name, rating, text]) => {
    const translation = reviewTranslations[language]?.[id]
    if (seen.some(stored => stored.includes(normalize(text)) ||
        (translation && stored.includes(normalize(translation))))) return
    cards.push({
      _id: 'maps-' + id, name, rating, text: translation || text,
      sourceUrl: 'https://maps.app.goo.gl/' + id,
      sourceLabel: translation ? captions[language] : captions.tr,
      textLanguage: translation ? language : 'tr',
    })
  })
  return cards.concat(originals.map(({ _id, name, rating, text, role, title, avatar }) =>
    ({ _id, name, rating, text, role, title, avatar })))
}
