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

// A stored role or bio is shown as stored. The admin's explicit "hide role"
// choice (role 'Varlı Kent') hides the title. The only addition is a missing
// language: a stored text identical to a preset profile gets that preset's
// translation, which is a translation of the same words.
export function profileField(member, field, language, fallback = localizedText(member[field], language)) {
  const value = member[field]
  const source = editableText(value)
  if (field === 'role' && source.trim() === 'Varlı Kent') return ''
  if (!source || isUsable(value?.[language])) return fallback
  const person = companyPeople(language).find(item => item.name === member.name)
  if (person && ['tr', 'en', 'es', 'de', 'ru', 'ar', 'ja', 'zh'].some(lang =>
    companyPeople(lang).some(item => item.name === member.name && item[field] === source)
  )) return person[field]
  return fallback
}
