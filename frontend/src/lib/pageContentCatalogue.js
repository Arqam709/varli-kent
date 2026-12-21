import translations from '../locales/publicCatalog.js'
import { buildingGuide } from './architectureBuild.js'
import { renovationShowroom } from './renovationPortfolio.js'
import { studioPage } from './interiorStudio.js'
import { hasHomeCopy, homeDefault } from './enquiry.js'
import { homeExamples } from './homeExamples.js'
import { companyStats } from './aboutContent.js'
import { homeUI } from './homeUI.js'
import { isListingPlatform } from './homeShowcase.js'
import { resolveCmsField } from './pageContentResolve.js'

import { PAGE_CONTENT_CATALOGUE_PATHS } from './pageContentPaths.js'

// The registry describes the editable fields and their historical English
// seeds. PAGE_CONTENT_CATALOGUE_PATHS identifies each field's translation slot.
export { PAGE_CONTENT_CATALOGUE_PATHS }

// Optional data comes from public records, never from the editor's unsaved
// form values. With no such record, avoid inventing a stat or project title.
export function pageFieldPreview(page, key, language, field, context = {}) {
  const t = translations[language]
  const path = PAGE_CONTENT_CATALOGUE_PATHS[page]?.[key]
  if (!t || typeof path !== 'string') {
    return { text: resolveCmsField(field, language, '') || '', builtIn: '', conditional: false, replaced: false }
  }

  const [group, ...parts] = path.split('.')
  let section = t[group]
  if (page === 'renovation') section = studioPage(section, language, 'renovation')
  if (page === 'interior-design') section = studioPage(section, language, 'interior')
  let fallback = parts.reduce((node, part) => node?.[part], section)
  let conditional = false

  if (page === 'renovation' && context.conceptGallery && (key === 'showroomLabel' || key === 'showroomHeading')) {
    const gallery = renovationShowroom(language, [])
    fallback = key === 'showroomLabel' ? gallery.label : gallery.heading
  }
  if (page === 'architecture' && parts[0] === 'services') {
    const column = parts[2] === 'title' ? 0 : 1
    fallback = buildingGuide(language).scope?.[parts[1]]?.[column] ?? fallback
  }
  if (page === 'construction') {
    if (key === 'viewerDesc') fallback = buildingGuide(language).intro
  }
  if (page === 'home') {
    if (key === 'projectsViewAll') fallback = homeExamples(language).more
    if (key === 'trustHeading' || key === 'trustBody') conditional = true
    if (group === 'stats') {
      conditional = true
      const metrics = companyStats(context.about, language, t.aboutPage.stats)
      fallback = metrics[Number(key.slice(-1)) - 1]?.label || ''
    }
    if (key === 'partnersLabel' && context.partners?.length) {
      const platforms = context.partners.filter(isListingPlatform)
      if (platforms.length === context.partners.length) fallback = t.homeExtras.platforms
      else if (platforms.length) fallback = homeUI(language).partnersAndPlatforms
    }
  }

  // A saved field is shown as saved; built-in copy only fills unsaved fields.
  const unsaved = page === 'home' ? homeDefault(key, t, language) : undefined
  const builtIn = (unsaved ?? fallback) || ''
  const saved = page === 'home' ? hasHomeCopy(field) : Boolean(field)
  const text = (saved ? resolveCmsField(field, language, fallback) : builtIn) || ''
  return { text, builtIn, conditional, replaced: false }
}

export const catalogueText = (page, key, language, context) =>
  pageFieldPreview(page, key, language, undefined, context).builtIn
