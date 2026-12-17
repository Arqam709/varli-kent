import { editableText } from './localizedText.js'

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
const seedLabels = ['Years Experience', 'Properties Listed', 'Happy Clients', 'Districts Covered']
const seedRoles = ['Senior Agent', 'Investment Advisor', 'Rental Specialist']

const rows = (items) => Array.isArray(items)
  ? items.filter(item => item && item.visible !== false).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  : []

export function publicAboutContent(data, defaults) {
  const result = { ...data }
  for (const [key, seed] of Object.entries(seedCopy)) {
    if (editableText(data[key]).trim() === seed) result[key] = defaults[key]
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
  result.contentBlocks = rows(data.contentBlocks)
  return result
}
