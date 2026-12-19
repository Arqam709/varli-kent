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
  return !original || original === seedCopy[key] ||
    (key === 'heroLabel' && original === 'Gürpınar · Beylikdüzü')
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

const rows = (items) => Array.isArray(items)
  ? items.filter(item => item && item.visible !== false).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  : []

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
  // Stored About text is shown as stored; built-in text fills only an empty field.
  for (const key of Object.keys(seedCopy)) {
    if (!editableText(data[key]).trim()) result[key] = defaults[key]
  }

  result.stats = rows(data.stats).filter(item => {
    const value = String(item.value ?? '').trim()
    const label = editableText(item.label).trim()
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
const officeLabels = {
  'YILLIK DENEYİM': 0, 'LİSTELENEN MÜLK': 1, 'MUTLU MÜŞTERİ': 2, 'HİZMET VERİLEN BÖLGE': 3,
}
export function companyStats(about, language, labels) {
  const defaults = { stats: ['10+', '500+', '120+', '50+'].map((value, i) => ({ value, label: labels[i] })), team: [] }
  return publicAboutContent({stats: about?.stats}, defaults).stats.map(row => {
    const source = editableText(row.label).trim()
    const index = officeLabels[source]
    const label = typeof index === 'number' ? labels[index] : localizedText(row.label, language)
    const value = String(row.value).trim()
    const plus = /^(\d{1,9})\+$/.exec(value)
    const count = plus ? Number(plus[1]) : null
    const text = plus ? Intl.NumberFormat(language).format(count) + '+' : value
    return { label, count, text }
  })
}

