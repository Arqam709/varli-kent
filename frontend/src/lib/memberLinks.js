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

const priorTitles = new Map([
  ['Deniz Arda Varlı', ['Owner', 'Founder']],
  ['Meryem Gamze Varlı', ['Co owner / Interior Designer', 'Co-Owner / Interior Designer']],
  ['Tuna Varlı', ['Architectural Consultant']],
  ['Metin Varlı', ['Senior Architect', 'Architect']],
  ['Hüseyin Bakırtaş', ['Renovation Expert']],
  ['Sadık Eren Yılmaz', ['Real Estate Agent']],
  ['Atakan Gülabi', ['Real Estate Agent']],
])

// The current API can omit a locale. A translated preset is safe only when
// the editor kept the original wording and provided no translation here.
export function profileField(member, field, language, fallback = localizedText(member[field], language)) {
  const value = member[field]
  const source = editableText(value)
  if (field === 'role' && source.trim() === 'Varlı Kent') return ''
  const person = companyPeople(language).find(item => item.name === member.name)
  // These exact legacy job titles are attached to public records. Keep all
  // future editor changes, and never manufacture members or project links.
  if (field === 'role' && member.name === 'Hasan Bakırtaş' && source === 'Renovation') {
    return { tr:'Tadilat ve Renovasyon', en:'Renovation', ar:'التجديد والترميم', de:'Sanierung und Renovierung', es:'Reformas', ru:'Ремонт и отделка', zh:'装修改造', ja:'リノベーション担当' }[language] || fallback
  }
  if (field === 'role' && person && priorTitles.get(member.name)?.includes(source)) return person.role
  if (field === 'bio' && !source && person && !editableText(member.longBio)) return person.bio
  if (!source || isUsable(value?.[language])) return fallback
  if (person && ['tr', 'en', 'es', 'de', 'ru', 'ar', 'ja', 'zh'].some(lang =>
    companyPeople(lang).some(item => item.name === member.name && item[field] === source)
  )) return person[field]
  return fallback
}
