import ServiceBrief from '../components/ServiceBrief'
import { enquiryCopy } from '../lib/enquiry'
import CustomFinish from '../components/CustomFinish'
import { chosenFinish, interiorGallery, interiorMessage, moveStyleRail, studioPage } from '../lib/interiorStudio.js'
import { interiorLineup } from '../lib/homeShowcase.js'
import { serviceMeta } from '../lib/serviceMeta.js'
import FinishPreview from '../components/FinishPreview'
import HomeQuote from './HomeQuote'
import './interiorDesign.css'
import { memo, useDeferredValue, useState, useEffect, useMemo, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../contexts/LanguageContext'
import usePageContent from '../lib/usePageContent'
import { sectionBackground } from '../lib/pageContentResolve'
import { useSiteSettings } from '../contexts/SiteSettingsContext'
import { C } from '../contexts/ThemeContext'
import WorkGalleryBase from '../components/WorkGallery'
import api from '../lib/api'
import useSeo from '../lib/useSeo'


const WorkGallery = memo(WorkGalleryBase)

const DESIGN_STYLES = [
  // Name and materials come from translations: interiorPage.styles[id].
  { id: 'contemporary', bg: '#252523' },
  { id: 'warm', bg: '#2a201a' },
  { id: 'coastal', bg: '#1a2228' },
  { id: 'classic', bg: '#221e18' },
  ...['japandi', 'midcentury', 'industrial', 'mediterranean', 'neoclassical', 'bohemian']
    .map(id => ({ id, bg: '#907961' })),
]

const DEFAULT_WALL_FINISHES = [
  { id: 'ivory', color: '#f5f0e8' },
  { id: 'warmSand', color: '#e8ddd0' },
  { id: 'slateBlue', color: '#8fa3b1' },
  { id: 'sage', color: '#8fa88a' },
  { id: 'charcoal', color: '#3d4655' },
  { id: 'navy', color: '#202a36' },
]

const DEFAULT_FLOOR_FINISHES = [
  { id: 'darkOak', color: '#4a3728' },
  { id: 'lightAsh', color: '#c4a882' },
  { id: 'concrete', color: '#8a8a8a' },
  { id: 'marble', color: '#efe9e1' },
]

// The built-in palette, used for any list an admin has not saved. Entries carry
// an id, not a name: the name shown is studioPalette.<list>[id] from the
// translations, shared with the other studio page so the wording matches.
const DEFAULT_MATERIALS = [
  { id: 'calacattaMarble', color: '#f2ede8' },
  { id: 'rawConcrete', color: '#8a8a8a' },
  { id: 'darkWalnut', color: '#3d2b1f' },
  { id: 'agedBrass', color: '#c9a35a' },
  { id: 'neroStone', color: '#1a1a1a' },
  { id: 'linenWhite', color: '#f8f5f0' },
  { id: 'forestGreen', color: '#4b6741' },
  { id: 'midnightNavy', color: '#202a36' },
]

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/

const sanitizedImage = (value) => {
  if (typeof value !== 'string' || !value.trim()) return ''
  try {
    const url = new URL(value.trim())
    return url.protocol === 'http:' || url.protocol === 'https:' ? value.trim() : ''
  } catch {
    return ''
  }
}

const sanitizedMaterials = (value) => {
  if (!Array.isArray(value) || value.length < 1 || value.length > 24) return null
  if (!value.every(item => item && typeof item === 'object' && !Array.isArray(item)
    && typeof item.name === 'string' && item.name.trim() && item.name.trim().length <= 80
    && typeof item.color === 'string' && HEX_COLOR.test(item.color))) return null
  return value.map(item => ({ name: item.name.trim(), color: item.color, image: sanitizedImage(item.image) }))
}

const sanitizedFinishes = (value, maximum) => {
  if (!Array.isArray(value) || value.length < 1 || value.length > maximum) return null
  if (!value.every(item => item && typeof item === 'object' && !Array.isArray(item)
    && typeof item.label === 'string' && item.label.trim() && item.label.trim().length <= 80
    && typeof item.color === 'string' && HEX_COLOR.test(item.color))) return null
  return value.map(item => ({ label: item.label.trim(), color: item.color }))
}

const useStudioPalette = (pageKey, names) => {
  const [overrides, setOverrides] = useState({ materials: null, wallFinishes: null, floorFinishes: null })
  useEffect(() => {
    let active = true
    api.get(`/studio-palette/${pageKey}`)
      .then(response => {
        if (!active) return
        const palette = response.data?.palette
        setOverrides({
          materials: sanitizedMaterials(palette?.materials),
          wallFinishes: sanitizedFinishes(palette?.wallFinishes, 16),
          floorFinishes: sanitizedFinishes(palette?.floorFinishes, 16),
        })
      })
      .catch(() => {})
    return () => { active = false }
  }, [pageKey])
  // Memoised on the catalogue object, so the lists keep their identity between
  // renders and only change when the language does.
  const defaults = useMemo(() => ({
    materials: DEFAULT_MATERIALS.map(({ id, color }) => ({ id, name: names.materials[id], color })),
    wallFinishes: DEFAULT_WALL_FINISHES.map(({ id, color }) => ({ id, label: names.wallFinishes[id], color })),
    floorFinishes: DEFAULT_FLOOR_FINISHES.map(({ id, color }) => ({ id, label: names.floorFinishes[id], color })),
  }), [names])
  // An admin-saved list is content and is shown exactly as it was typed.
  return {
    materials: overrides.materials || defaults.materials,
    wallFinishes: overrides.wallFinishes || defaults.wallFinishes,
    floorFinishes: overrides.floorFinishes || defaults.floorFinishes,
  }
}

const SECTION_ORDER = ['showroom', 'styles', 'finishes', 'palette', 'services', 'cta']
const DEFAULT_BANDS = {
  showroom: 'light',
  styles: 'dark',
  finishes: 'light',
  palette: 'dark',
  services: 'light',
  cta: 'dark',
}

const SECTION_BG = {
  showroom: C.softWhite,
  styles: C.charcoal,
  finishes: C.softWhite,
  palette: C.charcoal,
  services: C.softWhite,
  cta: C.charcoal,
}
const CANONICAL_BG = { dark: C.charcoal, light: C.softWhite }

export default function InteriorDesignPage() {
  const { t, language } = useLanguage()
  const p = useMemo(() => studioPage(t.interiorPage, language, 'interior'), [t.interiorPage, language])
  const styleRail = useRef(null)
  const { get: cms, isSectionVisible, bandFor } = usePageContent('interior-design', SECTION_ORDER, DEFAULT_BANDS)
  const bg = (key) => sectionBackground(key, bandFor(key), DEFAULT_BANDS, SECTION_BG, CANONICAL_BG)
  const fg = (key) => (bandFor(key) === 'dark' ? C.textLight : C.charcoal)
  const heading = cms('heroHeading', p.h1)
  const subtitle = cms('heroSubtitle', p.subtitle)
  const meta = useMemo(() => serviceMeta('interior-design', heading, subtitle), [heading, subtitle])
  useSeo({
    title: t.seo.interior,
    description: t.seoDescriptions.interior,
    language,
    path: '/interior-design',
    ...meta,
  })

  const { settings } = useSiteSettings()
  const [selectedStyle, setSelectedStyle] = useState('')
  const [images, setImages] = useState([])
  const { materials, wallFinishes, floorFinishes } = useStudioPalette('interior-design', t.studioPalette)
  const styleName = isSectionVisible('styles') && selectedStyle ? p.styles?.[selectedStyle]?.label : ''
  const finishes = isSectionVisible('finishes')
  const showroomEnabled = isSectionVisible('showroom') && settings?.showroomEnabled?.interior !== false
  useEffect(() => {
    if (!showroomEnabled) return
    const controller = new AbortController()
    const { signal } = controller
    api.get('/showroom/interior', { signal })
      .then(({ data }) => { if (!signal.aborted) setImages(interiorLineup(interiorGallery(data?.images))) })
      .catch(() => { if (!signal.aborted) setImages([]) })
    return () => controller.abort()
  }, [showroomEnabled])

  const hasGallery = showroomEnabled && images.length > 0
  // Keep a complete portfolio visible for new style choices which have no
  // tagged entries in the existing admin catalogue.
  const matching = styleName && images.some(item => item.style === selectedStyle)
  const filter = useDeferredValue(matching ? selectedStyle : '')
  const filteredImages = useMemo(() => filter ? interiorGallery(images, filter) : images, [filter, images])
  const allowQuote = isSectionVisible('cta')

  return (
    <div className="vk-service-page vi-page" lang={language}>
      <section className="vk-service-hero vi-hero">
        <img className="vi-hero-photo" src="/images/interiorHero.webp" alt="" fetchPriority="high" width="1536" height="1024" />
        <div className="vi-wrap">
          <div className="vi-intro">
            <p className="vi-label">{cms('heroLabel', p.label)}</p>
            <h1>{heading}</h1>
            <p className="vi-subtitle">{subtitle}</p>
            <div className="vi-actions">
              <Link to="/contact?interest=interior_design" className="vi-button vi-primary">
                {cms('heroCtaPrimary', p.ctaPrimary)}<span aria-hidden="true">↗</span>
              </Link>
              {isSectionVisible('styles') && (
                <a href="#design-styles" className="vi-button vi-secondary">
                  {cms('heroCtaSecondary', p.ctaSecondary)}<span aria-hidden="true">↓</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {hasGallery && (
        <section id="interior-portfolio" className="vi-band" data-tone={bandFor('showroom')}
          style={{ backgroundColor: bg('showroom'), color: fg('showroom') }}>
          <div className="vi-wrap">
            <div className="vi-heading">
              <div>
                <p className="vi-label">{cms('showroomLabel', p.showroomLabel)}</p>
                <h2>{cms('showroomHeading', p.showroomHeading)}</h2>
              </div>
              {filter && <div className="vi-filter">
                <span aria-live="polite">{p.styles[filter].label}</span>
                <button type="button" data-vi-clear="" className="vi-text-link" onClick={() => setSelectedStyle('')}>{p.allStyles} ×</button>
              </div>}
            </div>
            {filteredImages.length ? (
              <div className="vi-gallery" dir="ltr" data-total={filteredImages.length}>
                <WorkGallery service="interior" images={filteredImages} dark={bandFor('showroom') === 'dark'} />
              </div>
            ) : <p role="status">{p.noProjects}</p>}
          </div>
        </section>
      )}

      {isSectionVisible('styles') && (
        <section id="design-styles" className="vi-band" data-tone={bandFor('styles')}
          style={{ backgroundColor: bg('styles'), color: fg('styles') }}>
          <div className="vi-wrap">
            <div className="vi-heading">
              <div>
                <p className="vi-label">{cms('stylesLabel', p.stylesLabel)}</p>
                <h2>{cms('stylesHeading', p.stylesHeading)}</h2>
              </div>
              <div className="vi-style-navigation">
                <p className="vi-hint">{cms('stylesFilterHint', p.stylesFilterHint)}</p>
                <div className="vi-style-arrows">
                  {[-1, 1].map(step => (
                    <button key={step} type="button" data-style-step={step}
                      aria-label={step < 0 ? t.common.previous : t.common.next}
                      aria-controls="vi-style-rail" onClick={() => moveStyleRail(styleRail.current, step)}>
                      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d={step < 0 ? 'M20 12H4m7-7-7 7 7 7' : 'M4 12h16m-7-7 7 7-7 7'}
                          stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="vi-styles" id="vi-style-rail" ref={styleRail}>
              {DESIGN_STYLES.map((style, i) => (
                <button type="button" key={style.id} data-vi-style={style.id}
                  aria-pressed={selectedStyle === style.id}
                  onClick={() => setSelectedStyle(selectedStyle === style.id ? '' : style.id)}>
                  <span className="vi-style-photo" data-part={i} aria-hidden="true" style={{ backgroundColor: style.bg }}>
                    <img src={i < 4 ? '/images/interiorStyles.webp' : '/images/styleMore.webp'} loading="lazy" decoding="async" alt="" />
                    <span className="vi-check">✓</span>
                  </span>
                  <span className="vi-style-name">{p.styles?.[style.id]?.label}</span>
                  <span className="vi-materials">{p.styles?.[style.id]?.materials}</span>
                </button>
              ))}
            </div>
            <div className="vi-style-notes">
              <small aria-live="polite">{styleName ? p.selectedLabel + ' · ' + styleName : p.styleCount}</small>
              {matching && <a className="vi-text-link" href="#interior-portfolio">{p.viewProjects} <span aria-hidden="true">↑</span></a>}
              {finishes && <a className="vi-text-link" href="#interior-finishes">{p.finishesLabel} <span aria-hidden="true">↓</span></a>}
              {!finishes && allowQuote && styleName && <InteriorQuote p={p} language={language} styleName={styleName} />}
            </div>
          </div>
        </section>
      )}

      {finishes && (
        <section id="interior-finishes" className="vi-band vi-finishes" data-tone={bandFor('finishes')}
          style={{ backgroundColor: bg('finishes'), color: fg('finishes') }}>
          <InteriorFinishes p={p} language={language} cms={cms} styleName={styleName}
            wallFinishes={wallFinishes} floorFinishes={floorFinishes} allowQuote={allowQuote} />
        </section>
      )}

      {isSectionVisible('palette') && (
        <section className="vi-band vi-palette" data-tone={bandFor('palette')}
          style={{ backgroundColor: bg('palette'), color: fg('palette') }}>
          <div className="vi-wrap">
            <h2>{cms('paletteHeading', p.paletteHeading)}</h2>
            <ul>
              {materials.map((m, i) => (
                <li key={i}>
                  <span style={{ backgroundColor: m.color }}>
                    {m.image && <img src={m.image} loading="lazy" decoding="async" alt="" onError={e => { e.currentTarget.hidden = true }} />}
                  </span>
                  {m.name}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {isSectionVisible('services') && (
        <section className="vi-band vi-services" data-tone={bandFor('services')}
          style={{ backgroundColor: bg('services'), color: fg('services') }}>
          <div className="vi-wrap">
            <div>
              <p className="vi-label">{cms('servicesLabel', p.servicesLabel)}</p>
              <h2>{cms('servicesHeading', p.servicesHeading)}</h2>
            </div>
            <div>
              {p.services.map((svc, i) => (
                <article key={svc.num}>
                  <span aria-hidden="true">{svc.num}</span>
                  <div>
                    <h3>{cms(`service${i + 1}Title`, svc.title)}</h3>
                    <p>{cms(`service${i + 1}Desc`, svc.desc)}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {isSectionVisible('cta') && (
        <section className="vi-band vi-last" data-tone={bandFor('cta')}
          style={{ backgroundColor: bg('cta'), color: fg('cta') }}>
          <div className="vi-wrap">
            <div>
              <h2>{cms('ctaHeading', p.ctaHeading)}</h2>
              <p>{cms('ctaBody', p.ctaBody)}</p>
              <Link to="/contact?interest=interior_design" className="vi-button vi-primary">
                {cms('ctaBtn', p.ctaBtn)}<span aria-hidden="true">↗</span>
              </Link>
            </div>
            <ServiceBrief language={language} service="interior" color={fg('cta')} />
          </div>
        </section>
      )}
    </div>
  )
}

// Keep rapid picker updates local. They must not rebuild the gallery, restart
// its resize observer, or update the page metadata and style rail.
function InteriorFinishes({ p, language, cms, styleName, wallFinishes, floorFinishes, allowQuote }) {
  const [wallChoice, setWallChoice] = useState(null)
  const [floorChoice, setFloorChoice] = useState(null)
  const wall = useMemo(() => chosenFinish(wallFinishes, wallChoice, 1), [wallFinishes, wallChoice])
  const floor = useMemo(() => chosenFinish(floorFinishes, floorChoice), [floorFinishes, floorChoice])
  return (
    <div className="vi-wrap">
      <div className="vi-heading">
        <div>
          <p className="vi-label">{cms('finishesLabel', p.finishesLabel)}</p>
          <h2>{cms('finishesHeading', p.finishesHeading)}</h2>
        </div>
        <button type="button" className="vi-text-link" data-vi-reset="" onClick={() => { setWallChoice(null); setFloorChoice(null) }}>
          <span aria-hidden="true">↺</span> {p.resetFinishes}
        </button>
      </div>
      <div className="vi-studio">
        <figure>
          <FinishPreview wall={wall.color} floor={floor.color} />
          <figcaption>{cms('previewLabel', p.previewLabel)}</figcaption>
        </figure>
        <div className="vi-controls">
          <FinishOptions customLabel={p.customLabel} name="wall" label={p.wallLabel} items={wallFinishes} current={wall} select={setWallChoice} />
          <FinishOptions customLabel={p.customLabel} name="floor" label={p.floorLabel} items={floorFinishes} current={floor} select={setFloorChoice} />
          <p className="vi-choice" aria-live="polite" aria-atomic="true">
            <span>{p.selections}</span>
            <strong>{[styleName, wall.label, floor.label].filter(Boolean).join(' · ')}</strong>
          </p>
          {allowQuote && <InteriorQuote p={p} language={language} styleName={styleName} wall={wall.label} floor={floor.label} />}
        </div>
      </div>
    </div>
  )
}

function InteriorQuote({ p, language, styleName, wall, floor }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className="vi-button vi-primary" aria-haspopup="dialog"
        data-vi-request="" onClick={() => setOpen(true)}>
        {p.addToQuote}<span aria-hidden="true">↗</span>
      </button>
      {open && <HomeQuote requested="interior_design" onClose={() => setOpen(false)}
        interiorMessage={interiorMessage(p, (enquiryCopy[language] || enquiryCopy.en).message, styleName, wall, floor)} />}
    </>
  )
}

const FinishOptions = memo(function FinishOptions({ name, label, items, current, select, customLabel }) {
  return (
    <fieldset className="vi-options" data-finish={name}>
      <legend>{label}</legend>
      <div>
        {items.map((item, i) => (
          <button key={i} type="button" data-color={item.color} aria-pressed={current === item}
            onClick={() => select(item)} title={item.label}>
            <span style={{ backgroundColor: item.color }} aria-hidden="true" />
            {item.label}
          </button>
        ))}
      </div>
      <CustomFinish label={customLabel} heading={label} current={current} select={select} />
    </fieldset>
  )
})
