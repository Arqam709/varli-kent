import { companyPeople, companyValues } from './companyProfiles.js'
import { editableText, localizedText } from './localizedText.js'

// GET /about can return an auto-created document. Match individual original
// fields so that editing one paragraph or adding a real row works immediately.
const seedCopy = {
  heroLabel: 'Our Story',
  heroHeading: 'About Varlikent',
  heroSubtext: "Istanbul's premier luxury real estate agency, connecting discerning buyers and renters with exceptional properties.",
  missionLabel: 'Our Mission',
  missionHeading: 'A refined approach to luxury real estate.',
  missionParagraph1: "We bring together market insight, local expertise, and exceptional service to help buyers and sellers make confident, premium decisions across Istanbul's most desirable neighborhoods.",
  missionParagraph2: "Founded with a passion for Istanbul's unique architectural heritage and its exciting modern developments, Varlikent has been a trusted partner for international investors, expatriates, and local families seeking their ideal property.",
  teamLabel: 'Our Team',
  teamHeading: 'Meet Our Experts',
}

export function isAboutDefault(key, value) {
  const original = editableText(value).trim()
  return !original || original === seedCopy[key]
}

// Stable subdocument ids let the website recognize the three optional copy
// blocks without changing /about or leaking control codes into mobile text.
// The API matches translations by index, so edits must retain array order.
const statementIds = {
  horizon: '922f981210724cb7a616e440',
  purpose: '928c17ca9c4646edb3af103a',
  priorities: 'b58ec7134dc24157a4d1d0fa',
}

export const isStatement = block => Object.values(statementIds).includes(block?._id)

export function statementFields(blocks, language) {
  const copy = companyValues(language)
  return [['horizon', 'vision'], ['purpose', 'mission'], ['priorities', 'priorityTitle']].map(([key, label]) => {
    const field = blocks?.find?.(item => item?._id === statementIds[key])
    return {
      key, label: copy[label], defaultText: copy[key],
      source: editableText(field?.paragraphs?.[0]),
      text: localizedText(field?.paragraphs?.[0], language, copy[key]),
    }
  })
}

export function setStatement(blocks, key, text, language) {
  if (!Object.hasOwn(statementIds, key)) return blocks
  const _id = statementIds[key]
  const index = blocks.findIndex(block => block._id === _id)
  if (!text.trim()) return index < 0 ? blocks : blocks.filter(block => block._id !== _id)
  if (index < 0) {
    const { label } = statementFields([], language).find(f => f.key === key)
    const order = blocks.reduce((max, row) => Math.max(max, Number(row.order) || 0), -1) + 1
    return [...blocks, { _id, heading: label, paragraphs: [text], imagePosition: 'none', image: '', order }]
  }
  return blocks.map((block, i) => i === index ? { ...block, paragraphs: [text, ...block.paragraphs.slice(1)] } : block)
}

const seedLabels = ['Years Experience', 'Properties Listed', 'Happy Clients', 'Districts Covered']
const seedRoles = ['Senior Agent', 'Investment Advisor', 'Rental Specialist']

// Match each unverified figure against its original CMS label before translation.
// Editors can replace either field without losing the updated row.
const officeLabels = {
  'YILLIK DENEYİM': { index: 0, legacyValue: '3+' },
  'LİSTELENEN MÜLK': { index: 1, legacyValue: '100+' },
  'MUTLU MÜŞTERİ': { index: 2, legacyValue: '240+' },
  'HİZMET VERİLEN BÖLGE': { index: 3, legacyValue: '10+' },
}

const rows = (items) => Array.isArray(items)
  ? items.filter(item => item && item.visible !== false).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  : []

// Localize both the old office record and its exact replacement after a CMS save.
// Deleted, hidden or customized records remain under the editor's control.
const officeCounts = [5, 2, 7, 1]
const factLabels = {
  tr: ['Ana hizmet', 'Öncelikli ilçe', 'Gün açığız', 'Proje ekibi'],
  en: ['Core services', 'Focus districts', 'Days open per week', 'Project team'],
  de: ['Kernleistungen', 'Bezirke im Fokus', 'Öffnungstage pro Woche', 'Projektteam'],
  es: ['Servicios principales', 'Distritos prioritarios', 'Días de atención por semana', 'Equipo de proyecto'],
  ru: ['Основных услуг', 'Ключевых района', 'Дней в неделю', 'Проектная команда'],
  ar: ['خدمات رئيسية', 'منطقتان رئيسيتان', 'أيام عمل أسبوعيًا', 'فريق عمل واحد'],
  ur: ['بنیادی خدمات', 'اہم اضلاع', 'دن دفتر کھلا ہے', 'پروجیکٹ ٹیم'],
  zh: ['项核心服务', '个重点区域', '天营业（每周）', '支项目团队'],
  ja: ['つの主要サービス', 'つの重点エリア', '日営業（毎週）', 'つのプロジェクトチーム'],
}

// The business owns the figures in the CMS. Only translate known captions and
// animate valid numbers. Keep an edited value rather than replacing it in code.
const businessLabels = {
  tr: ['Teslim edilen iş', 'Memnuniyet oranı', 'Google değerlendirmesi', 'Ana hizmet'],
  en: ['Jobs completed', 'Client satisfaction', 'Google reviews', 'Core services'],
  de: ['Abgeschlossene Aufträge', 'Kundenzufriedenheit', 'Google-Bewertungen', 'Kernleistungen'],
  es: ['Trabajos entregados', 'Satisfacción del cliente', 'Reseñas de Google', 'Servicios principales'],
  ru: ['Завершённых работ', 'Удовлетворённость клиентов', 'Отзывов в Google', 'Основных услуг'],
  ar: ['أعمال منجزة', 'نسبة رضا العملاء', 'تقييمات على Google', 'خدمات رئيسية'],
  ur: ['مکمل شدہ کام', 'صارفین کا اطمینان', 'Google پر جائزے', 'بنیادی خدمات'],
  zh: ['项已交付工程', '客户满意度', '条 Google 评价', '项核心服务'],
  ja: ['件の完了実績', '顧客満足度', '件の Google クチコミ', 'つの主要サービス'],
}

function businessFact(item, language) {
  const key = businessLabels.tr.indexOf(editableText(item.label).trim())
  if (key === -1) return null
  const raw = String(item.value ?? '').trim()
  const percent = key === 1
  if (!(percent ? /^(?:%[0-9]{1,3}|[0-9]{1,3}%)$/ : /^[0-9]{1,9}\+?$/).test(raw)) return null
  const count = Number(raw.replace(/[%+]/g, ''))
  if (percent && count > 100) return null
  const text = percent
    ? new Intl.NumberFormat(language, { style: 'percent', maximumFractionDigits: 0 }).format(count / 100)
    : new Intl.NumberFormat(language).format(count) + (raw.endsWith('+') ? '+' : '')
  return { label: (businessLabels[language] || businessLabels.en)[key], count, percent, text, officeFact: true }
}

export function officeFacts(about, language) {
  const stats = rows(about?.stats)
  if (about?.stats?.length !== officeCounts.length || stats.length !== officeCounts.length) return []
  const business = stats.map(item => businessFact(item, language))
  if (business.every(Boolean) && new Set(business.map(item => item.label)).size === stats.length) return business
  const legacy = stats.every((item, i) => {
    const record = officeLabels[editableText(item.label).trim()]
    return record?.index === i && record.legacyValue === String(item.value).trim()
  })
  const current = stats.every((item, i) =>
    editableText(item.label).trim() === factLabels.tr[i] && String(item.value).trim() === String(officeCounts[i]))
  if (!legacy && !current) return []
  const format = new Intl.NumberFormat(language)
  return (factLabels[language] || factLabels.en).map((label, i) => {
    const count = officeCounts[i]
    return { label, count, text: format.format(count), officeFact: true }
  })
}

// The former English home-page defaults were saved separately from /about.
// Never pair a new figure with an unrelated, auto-created caption.
export function isLegacyFactCaption(metric, field) {
  if (!metric?.officeFact || field?.verified === true) return false
  const source = editableText(field).trim()
  return seedLabels.includes(source) || Object.hasOwn(officeLabels, source)
}

// The old About page mirrors the original team with copies of a single
// grey profile icon. The dedicated /team page has the current full roster.
// Only match these exact old images. A new portrait remains editor-controlled.
const blankPortraits = new Set([
  'eurlf9m4touodnwxkm3g.jpg', 'udyrup8frcnvoqnswf2p.jpg', 'xikmiecdrirmedtjxicg.jpg',
  'igbxjjxwpsru2xt5jued.jpg', 's0g1po2qxgl0z8v50rzu.jpg',
])
const blankAvatar = src => typeof src === 'string' && blankPortraits.has(src.split('/').pop())

export function publicAboutContent(data, defaults) {
  const result = { ...data }
  // Replace only empty fields and untouched agency boilerplate in the public view.
  for (const key of Object.keys(seedCopy)) {
    if (isAboutDefault(key, data[key])) result[key] = defaults[key]
  }

  result.stats = rows(data.stats).filter(item => {
    const value = String(item.value ?? '').trim()
    const label = editableText(item.label).trim()
    if (officeLabels[label]?.legacyValue === value) return false
    return value && label && !defaults.stats.some((sample, i) =>
      value === sample.value && (label === seedLabels[i] || label === sample.label))
  })
  result.team = rows(data.team).filter(member => {
    const name = typeof member.name === 'string' && member.name.trim()
    const role = editableText(member.role).trim()
    return name && (member.avatar || !defaults.team.some((sample, i) =>
      name === sample.name && (role === seedRoles[i] || role === sample.role)))
  })
  const people = companyPeople('tr')
  const isLegacyMirror = result.team.length === people.length &&
    people.every(person => result.team.some(row => row.name === person.name)) &&
    result.team.some(row => blankAvatar(row.avatar)) &&
    result.team.every(row => !row.avatar || blankAvatar(row.avatar)) &&
    isAboutDefault('teamHeading', data.teamHeading) && isAboutDefault('teamLabel', data.teamLabel)
  result.team = isLegacyMirror ? [] : result.team.map(row => blankAvatar(row.avatar) ? { ...row, avatar: '' } : row)
  result.contentBlocks = rows(data.contentBlocks).filter(block => !isStatement(block))
  return result
}

// Keep the numbers in /about as the single source of truth. Some older rows
// have a translated source label copied into every language.
export function companyStats(about, language, labels) {
  const facts = officeFacts(about, language)
  if (facts.length) return facts
  const defaults = { stats: ['10+', '500+', '120+', '50+'].map((value, i) => ({ value, label: labels[i] })), team: [] }
  return publicAboutContent({stats: about?.stats}, defaults).stats.map(row => {
    const source = editableText(row.label).trim()
    const index = officeLabels[source]?.index
    const label = typeof index === 'number' ? labels[index] : localizedText(row.label, language)
    const value = String(row.value).trim()
    const plus = /^(\d{1,9})\+$/.exec(value)
    const count = plus ? Number(plus[1]) : null
    const text = plus ? Intl.NumberFormat(language).format(count) + '+' : value
    return { label, count, text }
  })
}

