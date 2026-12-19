import translations from '../locales/publicCatalog.js'
import { allFieldDefs } from './pageContentRegistry.js'
import { PAGE_CONTENT_CATALOGUE_PATHS } from './pageContentPaths.js'

// The English wordings the site has shipped for a CMS text field: the
// registry seed the backend stores before anyone edits the field, and the
// current English catalogue text. The built-in es/zh/ja copy translates these
// wordings, and only these; see resolveCmsField.
export function shippedWording(pageKey, fieldKey) {
  const wordings = []
  const seed = allFieldDefs(pageKey).find(def => def.key === fieldKey)?.default
  if (typeof seed === 'string') wordings.push(seed)
  const path = PAGE_CONTENT_CATALOGUE_PATHS[pageKey]?.[fieldKey]
  const english = typeof path === 'string'
    ? path.split('.').reduce((node, part) => node?.[part], translations.en)
    : undefined
  if (typeof english === 'string') wordings.push(english)
  return wordings
}

// Admin explanation for the three visitor languages the server does not store.
const notes = {
  en: 'Spanish, Chinese and Japanese are visitor languages only: the server stores no translations for them. Visitors in these languages see the built-in translation while a field keeps its original wording. After you change the wording, they see your English text (or the original text) until a translation exists.',
  tr: 'İspanyolca, Çince ve Japonca yalnızca ziyaretçi dilleridir; sunucu bu diller için çeviri saklamaz. Bir alan özgün metnini korudukça bu ziyaretçiler yerleşik çeviriyi görür. Metni değiştirdiğinizde, bir çeviri eklenene kadar İngilizce metninizi (veya özgün metni) görürler.',
  ar: 'الإسبانية والصينية واليابانية لغات للزوار فقط، ولا يحفظ الخادم ترجمات لها. يرى زوار هذه اللغات الترجمة المضمّنة ما دام الحقل محتفظًا بنصه الأصلي. وبعد تغيير النص يرون نصك الإنجليزي (أو النص الأصلي) إلى أن تتوفر ترجمة.',
}
export const visitorLanguageNote = language => notes[language] || notes.en
