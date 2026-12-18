import translations from '../locales/publicCatalog.js'
import { buildingGuide } from './architectureBuild.js'
import { renovationShowroom } from './renovationPortfolio.js'
import { studioPage } from './interiorStudio.js'
import { enquiryCopy, revisedCopy, studioNoteField } from './enquiry.js'
import { homeExamples } from './homeExamples.js'
import { companyStats } from './aboutContent.js'
import { homeUI } from './homeUI.js'
import { isListingPlatform } from './homeShowcase.js'
import { resolveCmsField } from './pageContentResolve.js'
import { isUsable } from './localizedText.js'

// The registry describes the editable fields and their historical English
// seeds. This map identifies each field's translation slot. Some pages now
// derive their wording from a service guide or another published record.
export const PAGE_CONTENT_CATALOGUE_PATHS = {
  home: {
    heroLabel: 'hero.label',
    heroHeading1: 'hero.heading1',
    heroHeading2: 'hero.heading2',
    heroHeading3: 'hero.heading3',
    heroCtaPrimary: 'hero.ctaPrimary',
    heroCtaSecondary: 'hero.ctaSecondary',
    servicesLabel: 'services.label',
    servicesHeading: 'services.heading',
    servicesSubheading: 'services.subheading',
    aboutLabel: 'about.label',
    aboutHeading: 'about.heading',
    aboutBody1: 'about.body1',
    aboutBody2: 'about.body2',
    aboutCta: 'about.cta',
    browseLabel: 'browse.label',
    browseHeading: 'browse.heading',
    browseListings: 'browse.listings',
    browseSaleTitle: 'browse.sale.title',
    browseSaleDesc: 'browse.sale.desc',
    browseSaleBtn: 'browse.sale.btn',
    browseRentTitle: 'browse.rent.title',
    browseRentDesc: 'browse.rent.desc',
    browseRentBtn: 'browse.rent.btn',
    trustLabel: 'trust.label',
    trustHeading: 'trust.heading',
    trustBody: 'trust.body',
    processLabel: 'process.label',
    processHeading: 'process.heading',
    featuredLabel: 'featured.label',
    featuredHeading: 'featured.heading',
    featuredSubtitle: 'featured.subtitle',
    featuredViewAll: 'featured.viewAll',
    projectsLabel: 'projects.label',
    projectsHeading: 'projects.heading',
    projectsSubtitle: 'projects.subtitle',
    projectsViewAll: 'projects.viewAll',
    statsLabel1: 'stats.properties',
    statsLabel2: 'stats.years',
    statsLabel3: 'stats.clients',
    statsLabel4: 'stats.districts',
    testimonialsLabel: 'testimonials.label',
    testimonialsHeading: 'testimonials.heading',
    partnersLabel: 'partners.label',
    ctaHeading: 'cta.heading',
    ctaBody: 'cta.body',
    ctaBrowse: 'cta.browse',
    ctaContact: 'cta.contact',
  },
  architecture: {
    heroLabel: 'architecturePage.label',
    heroHeading: 'architecturePage.h1',
    heroSubtitle: 'architecturePage.subtitle',
    heroCtaPrimary: 'architecturePage.ctaPrimary',
    heroCtaSecondary: 'architecturePage.ctaSecondary',
    showroomLabel: 'architecturePage.showroomLabel',
    showroomHeading: 'architecturePage.showroomHeading',
    servicesLabel: 'architecturePage.servicesLabel',
    servicesHeading: 'architecturePage.servicesHeading',
    service1Title: 'architecturePage.services.0.title',
    service1Desc: 'architecturePage.services.0.desc',
    service2Title: 'architecturePage.services.1.title',
    service2Desc: 'architecturePage.services.1.desc',
    service3Title: 'architecturePage.services.2.title',
    service3Desc: 'architecturePage.services.2.desc',
    service4Title: 'architecturePage.services.3.title',
    service4Desc: 'architecturePage.services.3.desc',
    processLabel: 'architecturePage.processLabel',
    processHeading: 'architecturePage.processHeading',
    processStep1: 'architecturePage.processSteps.0',
    processStep2: 'architecturePage.processSteps.1',
    processStep3: 'architecturePage.processSteps.2',
    processStep4: 'architecturePage.processSteps.3',
    ctaHeading: 'architecturePage.ctaHeading',
    ctaBody: 'architecturePage.ctaBody',
    ctaBtn: 'architecturePage.ctaBtn',
  },
  construction: {
    heroLabel: 'constructionPage.label',
    heroHeading: 'constructionPage.h1',
    heroSubtitle: 'constructionPage.subtitle',
    heroCtaPrimary: 'constructionPage.ctaPrimary',
    heroCtaSecondary: 'constructionPage.ctaSecondary',
    viewerLabel: 'constructionPage.viewerLabel',
    viewerHeading: 'constructionPage.viewerHeading',
    viewerDesc: 'constructionPage.viewerDesc',
    progressLabel: 'constructionPage.progressLabel',
    completionLabel: 'constructionPage.completionLabel',
    servicesLabel: 'constructionPage.servicesLabel',
    servicesHeading: 'constructionPage.servicesHeading',
    processLabel: 'constructionPage.processLabel',
    processHeading: 'constructionPage.processHeading',
    seismicLabel: 'constructionPage.seismicLabel',
    seismicHeading: 'constructionPage.seismicHeading',
    seismicBody: 'constructionPage.seismicBody',
    showroomLabel: 'constructionPage.showroomLabel',
    showroomHeading: 'constructionPage.showroomHeading',
    ctaHeading: 'constructionPage.ctaHeading',
    ctaBody: 'constructionPage.ctaBody',
    ctaBtn: 'constructionPage.ctaBtn',
  },
  renovation: {
    heroLabel: 'renovationPage.label',
    heroHeading: 'renovationPage.h1',
    heroSubtitle: 'renovationPage.subtitle',
    heroCtaPrimary: 'renovationPage.ctaPrimary',
    heroCtaSecondary: 'renovationPage.ctaSecondary',
    transformLabel: 'renovationPage.transformLabel',
    transformHeading: 'renovationPage.transformHeading',
    beforeTitle: 'renovationPage.before',
    afterTitle: 'renovationPage.after',
    beforeItem1: 'renovationPage.beforeItems.0',
    beforeItem2: 'renovationPage.beforeItems.1',
    beforeItem3: 'renovationPage.beforeItems.2',
    beforeItem4: 'renovationPage.beforeItems.3',
    afterItem1: 'renovationPage.afterItems.0',
    afterItem2: 'renovationPage.afterItems.1',
    afterItem3: 'renovationPage.afterItems.2',
    afterItem4: 'renovationPage.afterItems.3',
    studioLabel: 'renovationPage.studioLabel',
    studioHeading: 'renovationPage.studioHeading',
    studioDesc: 'renovationPage.studioDesc',
    paletteLabel: 'renovationPage.paletteLabel',
    paletteHeading: 'renovationPage.paletteHeading',
    servicesLabel: 'renovationPage.servicesLabel',
    servicesHeading: 'renovationPage.servicesHeading',
    service1Title: 'renovationPage.services.0.title',
    service1Desc: 'renovationPage.services.0.desc',
    service2Title: 'renovationPage.services.1.title',
    service2Desc: 'renovationPage.services.1.desc',
    service3Title: 'renovationPage.services.2.title',
    service3Desc: 'renovationPage.services.2.desc',
    service4Title: 'renovationPage.services.3.title',
    service4Desc: 'renovationPage.services.3.desc',
    showroomLabel: 'renovationPage.showroomLabel',
    showroomHeading: 'renovationPage.showroomHeading',
    ctaHeading: 'renovationPage.ctaHeading',
    ctaBody: 'renovationPage.ctaBody',
    ctaBtn: 'renovationPage.ctaBtn',
  },
  "interior-design": {
    heroLabel: 'interiorPage.label',
    heroHeading: 'interiorPage.h1',
    heroSubtitle: 'interiorPage.subtitle',
    heroCtaPrimary: 'interiorPage.ctaPrimary',
    heroCtaSecondary: 'interiorPage.ctaSecondary',
    stylesLabel: 'interiorPage.stylesLabel',
    stylesHeading: 'interiorPage.stylesHeading',
    stylesFilterHint: 'interiorPage.stylesFilterHint',
    showroomLabel: 'interiorPage.showroomLabel',
    showroomHeading: 'interiorPage.showroomHeading',
    finishesLabel: 'interiorPage.finishesLabel',
    finishesHeading: 'interiorPage.finishesHeading',
    previewLabel: 'interiorPage.previewLabel',
    paletteHeading: 'interiorPage.paletteHeading',
    servicesLabel: 'interiorPage.servicesLabel',
    servicesHeading: 'interiorPage.servicesHeading',
    service1Title: 'interiorPage.services.0.title',
    service1Desc: 'interiorPage.services.0.desc',
    service2Title: 'interiorPage.services.1.title',
    service2Desc: 'interiorPage.services.1.desc',
    service3Title: 'interiorPage.services.2.title',
    service3Desc: 'interiorPage.services.2.desc',
    service4Title: 'interiorPage.services.3.title',
    service4Desc: 'interiorPage.services.3.desc',
    ctaHeading: 'interiorPage.ctaHeading',
    ctaBody: 'interiorPage.ctaBody',
    ctaBtn: 'interiorPage.ctaBtn',
  },
  team: {
    heroLabel: 'teamPage.label',
    heroHeading: 'teamPage.heading',
    heroSubtitle: 'teamPage.subtitle',
    emptyText: 'teamPage.empty',
  },
  contact: {
    heroLabel: 'contactPage.label',
    heroHeading: 'contactPage.heading',
    heroSubtitle: 'contactPage.subtitle',
    officeLocationLabel: 'contactPage.officeLocation',
    interestLabel: 'contactPage.interestLabel',
    sendBtn: 'contactPage.sendBtn',
    successHeading: 'contactPage.successHeading',
    successBody: 'contactPage.successBody',
  },
}

// Apply exactly the replacements used after cms() in HomePage. A translated
// or manually edited value other than the old captions passes through intact.
function homeCaption(key, value, t, language) {
  const copy = enquiryCopy[language] || enquiryCopy.en
  switch (key) {
    case 'heroHeading1': return revisedCopy(value, copy.heading[0], t.hero.heading1, 'Tasarlıyoruz, İnşa Ediyoruz')
    case 'heroHeading2': return revisedCopy(value, copy.heading[1], t.hero.heading2)
    case 'heroHeading3': return revisedCopy(value, copy.heading[2], t.hero.heading3)
    case 'heroLabel': return revisedCopy(value, 'İstanbul · Beylikdüzü', t.hero.label)
    case 'heroCtaPrimary': return revisedCopy(value, t.constructionPage.ctaPrimary, t.hero.ctaPrimary, 'Hizmetleri Keşfedin', 'Explore Services')
    case 'ctaBrowse': return revisedCopy(value, t.constructionPage.ctaPrimary, t.cta.browse, 'Explore Services')
    case 'trustLabel': return studioNoteField('label', value, t.trust.label)
    case 'trustHeading': return studioNoteField('heading', value, t.trust.heading)
    case 'trustBody': return studioNoteField('body', value, t.trust.body)
    default: return value
  }
}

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
  let bypass = false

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
    if (key === 'showroomLabel') fallback = resolveCmsField(context.fields?.progressLabel, language, section.progressLabel)
    if (key === 'showroomHeading') {
      conditional = true
      fallback = context.project?.name || ''
    }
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
      bypass = platforms.length === context.partners.length
      if (bypass) fallback = t.homeExtras.platforms
      else if (platforms.length) fallback = homeUI(language).partnersAndPlatforms
    }
  }

  const format = value => page === 'home' ? homeCaption(key, value, t, language) : value
  const builtIn = format(fallback) || ''
  const saved = bypass ? fallback : resolveCmsField(field, language, fallback)
  const text = format(saved) || ''
  const replaced = isUsable(field?.[language]) && (bypass || text !== saved)
  return { text, builtIn, conditional, replaced }
}

export const catalogueText = (page, key, language, context) =>
  pageFieldPreview(page, key, language, undefined, context).builtIn
