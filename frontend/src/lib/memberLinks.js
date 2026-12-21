import { editableText, localizedText, isUsable } from './localizedText.js'
import { companyPeople } from './companyProfiles.js'

// Keep the original image URL usable by existing clients. A fragment does
// not change the HTTP request. The public site resolves it against current
// visible showroom records, so a disabled gallery never becomes a fallback.
const LINKED = /#vk-project=([a-f\d]{24})$/i

export function linkedWorkId(value) {
  return typeof value === 'string' ? value.match(LINKED)?.[1] || '' : ''
}

export function projectImageLink(project) {
  const slide = project.slides.find(s => !s.video)
  if (!slide || !/^[a-f\d]{24}$/i.test(slide._id)) return ''
  const url = slide.url.split('#')[0]
  if (!/^(?:https?:\/\/|\/(?!\/))/i.test(url) || /[\s\\]/.test(url)) return ''
  const linked = url + '#vk-project=' + slide._id
  return linked.length <= 2048 ? linked : ''
}

export function selectedProjects(links, projects) {
  const index = new Map()
  for (const project of projects) {
    for (const slide of project.slides) index.set(slide._id, project)
  }
  return [...new Set(links.map(url => index.get(linkedWorkId(url))).filter(Boolean))]
}

// The server does not store ES/ZH/JA. Older records can also contain the
// English source in every slot. Translate only these known English titles
// for display, without assigning anyone a role based on their name.
const roleTranslations = new Map([
  ['Co owner / Interior Designer', {
    tr: 'Şirket Ortağı · İç Mekân Tasarımcısı', de: 'Mitinhaberin · Innenraumdesignerin',
    ar: 'شريكة في الملكية ومصممة داخلية', ru: 'Совладелица и дизайнер интерьеров',
    ur: 'شریک مالکہ اور انٹیریئر ڈیزائنر', es: 'Copropietaria y diseñadora de interiores',
    zh: '合伙人兼室内设计师', ja: '共同オーナー・インテリアデザイナー',
  }],
  ['Owner', { es: 'Propietario', zh: '公司所有者', ja: 'オーナー' }],
  ['Senior Architect', { es: 'Arquitecto sénior', zh: '资深建筑师', ja: 'シニア建築家' }],
  ['Architectural Consultant', { es: 'Asesor de arquitectura', zh: '建筑顾问', ja: '建築コンサルタント' }],
  ['Renovation Expert', { es: 'Especialista en reformas', zh: '翻新专家', ja: 'リノベーション専門家' }],
  ['Renovation', { es: 'Reformas', zh: '翻新', ja: 'リノベーション' }],
  ['Real Estate Agent', { es: 'Agente inmobiliario', zh: '房地产经纪人', ja: '不動産仲介担当' }],
])

// Match the exact English role and its original machine translation.
// A changed title, manual translation or biography stays as supplied.
const legacyRolesTr = new Map([
  ['Owner', ['Sahibi', 'Şirket Sahibi']],
  ['Renovation Expert', ['Yenileme Uzmanı', 'Tadilat ve Renovasyon Uzmanı']],
  ['Renovation', ['Yenileme', 'Tadilat ve Renovasyon']],
  ['Real Estate Agent', ['Emlakçı', 'Gayrimenkul Danışmanı']],
])

export function profileField(member, field, language, fallback = localizedText(member[field], language)) {
  const value = member[field]
  const source = editableText(value)
  if (field === 'role' && source.trim() === 'Varlı Kent') return ''
  if (field === 'role' && language === 'tr' && value?.sourceLang === 'en' &&
      value?.meta?.langs?.tr?.by !== 'manual') {
    const pair = legacyRolesTr.get(source.trim())
    if (pair && (!isUsable(value.tr) || value.tr.trim() === pair[0] || value.tr.trim() === source.trim())) {
      return pair[1]
    }
  }
  if (field === 'role' && value?.sourceLang === 'en' && isUsable(value.en) &&
      (!isUsable(value[language]) || value[language].trim() === value.en.trim())) {
    const translation = roleTranslations.get(value.en.trim())?.[language]
    if (typeof translation === 'string') return translation
  }
  if (!source || isUsable(value?.[language])) return fallback
  const person = companyPeople(language).find(item => item.name === member.name)
  if (person && ['tr', 'en', 'es', 'de', 'ru', 'ar', 'ja', 'zh'].some(lang =>
    companyPeople(lang).some(item => item.name === member.name && item[field] === source)
  )) return person[field]
  return fallback
}
