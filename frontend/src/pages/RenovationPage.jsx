import HomeQuote from './HomeQuote'
import CustomFinish from '../components/CustomFinish'
import { chosenFinish, renovationMessage, studioPage } from '../lib/interiorStudio.js'
import { renovationShowroom } from '../lib/renovationPortfolio.js'
import { enquiryCopy } from '../lib/enquiry.js'
import ServiceBrief from '../components/ServiceBrief'
import { memo, useCallback, useState, useEffect, useMemo } from 'react'
import { serviceMeta } from '../lib/serviceMeta.js'
import './interiorDesign.css'
import './renovation.css'
import { Link } from 'react-router-dom'
import { useLanguage } from '../contexts/LanguageContext'
import usePageContent from '../lib/usePageContent'
import { sectionBackground } from '../lib/pageContentResolve'
import { useSiteSettings } from '../contexts/SiteSettingsContext'
import { C } from '../contexts/ThemeContext'
import WorkGallery from '../components/WorkGallery'
import api from '../lib/api'
import useSeo from '../lib/useSeo'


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

const LIGHTING_MOOD_CONFIGS = [
  { id: 'day', filter: 'brightness(1.08) saturate(1.05)', tint: 'rgba(245,240,232,0.06)' },
  { id: 'warm', filter: 'brightness(0.96) saturate(1.15) sepia(0.12)', tint: 'rgba(var(--vk-gold-rgb), 0.10)' },
  { id: 'cool', filter: 'brightness(0.95) saturate(0.9)', tint: 'rgba(143,163,177,0.10)' },
  { id: 'night', filter: 'brightness(0.7) saturate(1.1)', tint: 'rgba(32,42,54,0.35)' },
]

const SECTION_ORDER = ['showroom', 'transform', 'studio', 'palette', 'services', 'cta']
const DEFAULT_BANDS = {
  showroom: 'light',
  transform: 'dark',
  studio: 'light',
  palette: 'dark',
  services: 'light',
  cta: 'dark',
}

const SECTION_BG = {
  showroom: C.softWhite,
  transform: C.charcoal,
  studio: C.softWhite,
  palette: C.charcoal,
  services: C.softWhite,
  cta: C.charcoal,
}
const CANONICAL_BG = { dark: C.charcoal, light: C.softWhite }

export default function RenovationPage() {
  const { t, language } = useLanguage()
  const p = useMemo(() => studioPage(t.renovationPage, language, 'renovation'), [t.renovationPage, language])
  const { get: cms, isSectionVisible, bandFor, loading } = usePageContent('renovation', SECTION_ORDER, DEFAULT_BANDS)
  const bg = (key) => sectionBackground(key, bandFor(key), DEFAULT_BANDS, SECTION_BG, CANONICAL_BG)
  const fg = (key) => (bandFor(key) === 'dark' ? C.textLight : C.charcoal)
  const heading = cms('heroHeading', p.h1)
  const subtitle = cms('heroSubtitle', p.subtitle)
  const meta = useMemo(() => serviceMeta('renovation', heading, subtitle), [heading, subtitle])
  useSeo({
    title: t.seo.renovation,
    description: t.seoDescriptions.renovation,
    language,
    path: '/renovation',
    ...meta,
  })

  const { settings } = useSiteSettings()
  const [records, setRecords] = useState(null)
  const palette = useStudioPalette('renovation', t.studioPalette)
  const showroomEnabled = isSectionVisible('showroom') && settings?.showroomEnabled?.renovation !== false
  useEffect(() => {
    if (!showroomEnabled) return
    const controller = new AbortController()
    const { signal } = controller
    api.get('/showroom/renovation', { signal })
      .then(({ data }) => {
        if (signal.aborted) return
        setRecords(data?.success === false ? null : data?.images)
      })
      .catch(() => { if (!signal.aborted) setRecords(null) })
    return () => controller.abort()
  }, [showroomEnabled])

  const gallery = useMemo(() => renovationShowroom(language, records), [language, records])
  const { images } = gallery
  const hasGallery = !loading && showroomEnabled && images.length > 0
  const galleryHeading = cms('showroomHeading', gallery.heading || p.showroomHeading)
  const studioLink = isSectionVisible('studio') && (
    <a href="#renovation-studio" className={hasGallery ? 'vi-text-link' : 'vi-button vi-secondary'}>
      {cms('heroCtaSecondary', p.ctaSecondary)}<span aria-hidden="true">↓</span>
    </a>
  )

  return (
    <div className="vk-service-page vi-page" lang={language}>
      <section className="vk-service-hero vi-hero" data-vr-hero="">
        <img className="vi-hero-photo" src="/images/renovationHero.webp" alt="" fetchPriority="high" width="1536" height="1024" />
        <div className="vi-wrap">
          <div className="vi-intro">
            <p className="vi-label">{cms('heroLabel', p.label)}</p>
            <h1>{heading}</h1>
            <p className="vi-subtitle">{subtitle}</p>
            <div className="vi-actions">
              <Link to="/contact?interest=renovation" className="vi-button vi-primary">
                {cms('heroCtaPrimary', p.ctaPrimary)}<span aria-hidden="true">↗</span>
              </Link>
              {hasGallery ? (
                <a href="#renovation-portfolio" className="vi-button vi-secondary">
                  {galleryHeading}<span aria-hidden="true">↓</span>
                </a>
              ) : studioLink}
            </div>
          </div>
        </div>
      </section>

      {hasGallery && (
        <section id="renovation-portfolio" className="vi-band" data-tone={bandFor('showroom')}
          style={{ backgroundColor: bg('showroom'), color: fg('showroom') }}>
          <div className="vi-wrap">
            <div className="vi-heading">
              <div>
                <p className="vi-label">{cms('showroomLabel', gallery.label || p.showroomLabel)}</p>
                <h2>{galleryHeading}</h2>
              </div>
              {studioLink}
            </div>
            <div className="vi-gallery" dir="ltr" data-total={gallery.examples?.length || images.length}>
              <WorkGallery service="renovation" images={images} dark={bandFor('showroom') === 'dark'} />
            </div>
          </div>
        </section>
      )}

      {isSectionVisible('transform') && (
        <section className="vi-band" data-tone={bandFor('transform')}
          style={{ backgroundColor: bg('transform'), color: fg('transform') }}>
          <div className="vi-wrap vr-compare">
            <div>
              <p className="vi-label">{cms('transformLabel', p.transformLabel)}</p>
              <h2>{cms('transformHeading', p.transformHeading)}</h2>
              <table>
                <thead>
                  <tr>
                    <th scope="col">{cms('beforeTitle', p.before)}</th>
                    <th scope="col">{cms('afterTitle', p.after)}</th>
                  </tr>
                </thead>
                <tbody>
                  {p.beforeItems.map((item, i) => (
                    <tr key={i}>
                      <td>{cms(`beforeItem${i + 1}`, item)}</td>
                      <td>{cms(`afterItem${i + 1}`, p.afterItems[i])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <figure className="vr-pair" dir="ltr">
              <img src="/images/renewKitchen.webp" alt="" loading="lazy" decoding="async" width="1774" height="887" />
              <figcaption>
                <span dir="auto">{cms('beforeTitle', p.before)}</span>
                <span dir="auto">{cms('afterTitle', p.after)}</span>
              </figcaption>
            </figure>
          </div>
        </section>
      )}

      {isSectionVisible('studio') && (
        <section id="renovation-studio" className="vi-band" data-tone={bandFor('studio')}
          style={{ backgroundColor: bg('studio'), color: fg('studio') }}>
          <div className="vi-wrap">
            <div className="vi-heading">
              <div>
                <p className="vi-label">{cms('studioLabel', p.studioLabel)}</p>
                <h2>{cms('studioHeading', p.studioHeading)}</h2>
              </div>
              <p className="vi-hint">{cms('studioDesc', p.studioDesc)}</p>
            </div>
            <RenovationStudio p={p} {...palette} allowQuote={isSectionVisible('cta')}
              controls={t.interiorPage} greeting={(enquiryCopy[language] || enquiryCopy.en).message} />
          </div>
        </section>
      )}

      {isSectionVisible('palette') && (
        <section className="vi-band vi-palette" data-tone={bandFor('palette')}
          style={{ backgroundColor: bg('palette'), color: fg('palette') }}>
          <div className="vi-wrap">
            <p className="vi-label">{cms('paletteLabel', p.paletteLabel)}</p>
            <h2>{cms('paletteHeading', p.paletteHeading)}</h2>
            <ul>
              {palette.materials.map((m, i) => (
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
              <Link to="/contact?interest=renovation" className="vi-button vi-primary">
                {cms('ctaBtn', p.ctaBtn)}<span aria-hidden="true">↗</span>
              </Link>
            </div>
            <ServiceBrief language={language} service="renovation" color={fg('cta')} />
          </div>
        </section>
      )}
    </div>
  )
}

function RenovationStudio({ p, materials, wallFinishes, floorFinishes, allowQuote, controls, greeting }) {
  const [showQuote, setShowQuote] = useState(false)
  const [reveal, setReveal] = useState(50)
  const [selection, setSelection] = useState({})
  const [light, setLight] = useState(0)
  const mood = LIGHTING_MOOD_CONFIGS[light]
  // Preserve the original oak illustration as a default option. A saved
  // material list replaces the full palette, including this built-in finish.
  const upperMaterials = useMemo(() => materials[0]?.id
    ? [{ id: 'naturalOak', name: p.oakLabel, color: '#b27b48' }, ...materials]
    : materials, [materials, p.oakLabel])
  const upper = chosenFinish(upperMaterials, selection.upper)
  const material = chosenFinish(materials, selection.material)
  const wall = chosenFinish(wallFinishes, selection.wall, 1)
  const floor = chosenFinish(floorFinishes, selection.floor)
  // Moving the divider should only change the clip, not redraw both rooms.
  const before = useMemo(() => <Kitchen />, [])
  const upperColor = upper.id === 'naturalOak' ? 'url(#vr-oak-new)' : upper.color
  const after = useMemo(() => (
    <Kitchen renovated upper={upperColor} material={material.color} wall={wall.color} floor={floor.color} />
  ), [upperColor, material.color, wall.color, floor.color])
  const select = useCallback((key, item) => {
    setSelection(current => current[key] === item ? current : { ...current, [key]: item })
    setReveal(position => position > 70 ? 50 : position)
  }, [])

  return (
    <div className="vr-studio">
      <figure>
        <div className="vk-room-slider vr-slider">
          {before}
          <div className="vr-result" style={{ clipPath: `inset(0 0 0 ${reveal}%)`, filter: mood.filter }}>
            {after}
            <div className="vr-tint" style={{ backgroundColor: mood.tint }} />
          </div>
          <span className="vr-before" aria-hidden="true" style={{ opacity: reveal > 24 ? 1 : 0 }}>{p.before}</span>
          <span className="vr-after" aria-hidden="true" style={{ opacity: reveal < 76 ? 1 : 0 }}>{p.after}</span>
          <span className="vr-handle" aria-hidden="true" style={{ left: reveal + '%' }}>
            <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
              <circle cx="22" cy="22" r="21" fill="#fffdf6" />
              <path d="M17 16l-6 6 6 6m10-12 6 6-6 6" stroke="#22251e" strokeLinecap="round" strokeWidth="2" />
            </svg>
          </span>
          <input type="range" dir="ltr" min={0} max={100} value={reveal}
            onChange={e => setReveal(Number(e.target.value))} aria-label={p.revealSlider}
            aria-valuetext={`${p.before} ${reveal}% · ${p.after} ${100 - reveal}%`} />
        </div>
        <figcaption>{p.dragLabel}</figcaption>
      </figure>
      <div className="vr-tools">
        <Swatches customLabel={p.customLabel} name="upper" label={p.upperLabel} items={upperMaterials} value={upper} select={select} />
        <Swatches customLabel={p.customLabel} name="material" label={p.materialLabel} items={materials} value={material} select={select} />
        <Swatches customLabel={p.customLabel} name="wall" label={p.wallLabel} items={wallFinishes} value={wall} select={select} />
        <Swatches customLabel={p.customLabel} name="floor" label={p.floorLabel} items={floorFinishes} value={floor} select={select} />
        <fieldset className="vr-lighting">
          <legend>{p.lightingLabel}</legend>
          <div className="vr-moods">
            {LIGHTING_MOOD_CONFIGS.map(({ id, filter, tint }, i) => (
              <button key={id} type="button" aria-pressed={i === light} data-filter={filter} data-tint={tint}
                onClick={() => { setLight(i); if (reveal > 70) setReveal(50) }}>
                {p.lightingMoods[i]}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="vr-actions">
          <button type="button" className="vi-text-link" data-vr-reset=""
            onClick={() => { setLight(0); setReveal(50); setSelection({}) }}>
            <span aria-hidden="true">↺</span>{controls.resetFinishes}
          </button>
          {allowQuote && (
            <button type="button" className="vi-button vi-primary" data-vr-request="" aria-haspopup="dialog"
              onClick={() => setShowQuote(true)}>{controls.addToQuote}<span aria-hidden="true">↗</span>
            </button>
          )}
        </div>
      </div>
      {showQuote && allowQuote && (
        <HomeQuote requested="renovation" onClose={() => setShowQuote(false)}
          renovationMessage={renovationMessage(p, greeting, material.name || material.label, wall.label, floor.label, p.lightingMoods[light], upper.name || upper.label)} />
      )}
    </div>
  )
}

const Swatches = memo(function Swatches({ name, label, items, value, select, customLabel }) {
  return (
    <fieldset data-vr-choice={name}>
      <legend>{label}<span aria-live="polite">{value.name || value.label}</span></legend>
      <div className="vr-swatches">
        {items.map((item, i) => (
          <button type="button" key={i} aria-label={item.name || item.label} title={item.name || item.label}
            aria-pressed={value === item} data-color={item.color} onClick={() => select(name, item)}>
            <span style={{ backgroundColor: item.color }} />
          </button>
        ))}
      </div>
      <CustomFinish label={customLabel} heading={label} current={value} select={item => select(name, item)} />
    </fieldset>
  )
})

// Both illustrations share the same viewpoint and cabinet positions so the
// comparison line stays aligned at every screen size and in either direction.
function Kitchen({ renovated = false, upper, material, wall, floor }) {
  const finish = renovated ? 'new' : 'old'
  return (
    <svg viewBox="0 0 760 480" width="100%" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={'vr-light-' + finish} x2="1" y2=".24">
          <stop stopColor="#201811" stopOpacity={renovated ? '.21' : '.47'} />
          <stop offset=".66" stopColor="#211304" stopOpacity={renovated ? '0' : '.17'} />
          <stop offset="1" stopColor="#fff1d4" stopOpacity={renovated ? '.21' : '0'} />
        </linearGradient>
        <linearGradient id={'vr-shade-' + finish} x2="0" y2="1">
          <stop stopColor="#241e17" stopOpacity=".56" />
          <stop offset=".47" stopColor="#5a473b" stopOpacity=".08" />
          <stop offset="1" stopColor="#533d2c" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={'vr-oak-' + finish}>
          <stop stopColor={renovated ? '#895c34' : '#664021'} />
          <stop offset=".68" stopColor={renovated ? '#cc9461' : '#95643b'} />
          <stop offset="1" stopColor={renovated ? '#b27b48' : '#794627'} />
        </linearGradient>
        {renovated ? (
          <linearGradient id="vr-wash" x2="0" y2="1">
            <stop stopColor="#ffe9b6" stopOpacity=".88" />
            <stop offset="1" stopColor="#fff1c3" stopOpacity="0" />
          </linearGradient>
        ) : (
          <pattern id="vr-tile" width="40" height="40" patternUnits="userSpaceOnUse">
            <rect width="40" height="40" fill="#d6c8af" stroke="#94846f" />
            <path fill="none" stroke="#f5ebd0" d="M2 39V2H39" />
            <path fill="#917b5b" d="M20 15l5 5-5 5-5-5Z" />
          </pattern>
        )}
      </defs>

      <path data-vr-fill="wall" fill={renovated ? wall : 'url(#vr-tile)'} d="M0 0H760V251H0Z" />
      <path fill={renovated ? 'url(#vr-wash)' : 'url(#vr-shade-old)'} d="M0 121H760V215H0Z" />
      <path data-vr-fill="floor" fill={renovated ? floor : '#938675'} d="M0 380H760V480H0Z" />
      <path fill="none" stroke="#2a1910" opacity=".24" strokeWidth="2"
        d="M94 380-32 480M189 380 110 480M284 380 245 480M380 380V480M476 380 515 480M571 380 650 480M666 380 792 480M46 418H159M494 427H606M380 453H504" />
      <path fill={'url(#vr-shade-' + finish + ')'} d="M0 380H760V477H0Z" />
      <path fill="#352619" d="M0 365H760V390H0Z" />

      {/* Cabinet fronts, shadow gaps, worktop and shelf lighting. */}
      <path fill="#3d2c1d" d="M0 0H760V124H0ZM0 242H760V379H0Z" />
      {[0, 1, 2, 3, 4, 5].map(i => (
        <g key={i} transform={`translate(${i * 127} 0)`}>
          <path data-vr-fill="upper" fill={renovated ? upper : 'url(#vr-oak-old)'} d="M0 0H125V122H0Z" />
          <path data-vr-fill="material" fill={renovated ? material : 'url(#vr-oak-old)'} d="M0 245H125V378H0Z" />
          {renovated ? (
            <>
              {upper === 'url(#vr-oak-new)' && <>
                <path stroke="#f3d0a6" opacity=".4" d="M2 0V121M38 0V121M79 0V121M83 0V121M109 0V121" />
                <path stroke="#51371d" opacity=".3" d="M6 0V121M17 0V121M48 0V121M89 0V121M122 0V121" />
              </>}
              <path fill="#9b733e" d="M38 254H87V258H38Z" />
              <path stroke="#efd3a2" d="M38 254H87" />
            </>
          ) : (
            <>
              <path fill="none" stroke="#512f16" strokeWidth="5"
                d="M13 32Q62-9 112 32V106H13ZM13 275Q62 240 112 275V364H13Z" />
              <path fill="none" stroke="#c5915c" strokeWidth="2"
                d="M17 35Q62-3 108 35V102H17ZM17 278Q62 245 108 278V360H17Z" />
              <path stroke="#382417" strokeWidth="5" d="M101 76V97M101 280V301" />
            </>
          )}
        </g>
      ))}
      {renovated && <path stroke="#fff8df" strokeWidth="4" d="M0 124H760" />}
      <path fill={renovated ? '#f0e9dc' : '#ac9783'} d="M0 226H760V245H0Z" />
      <path fill="#392613" opacity=".2" d="M0 238H760V245H0Z" />
      <path fill={'url(#vr-shade-' + finish + ')'} d="M0 245H760V267H0Z" />

      {/* Sink, tap, cutting boards and herbs. */}
      <path fill="#493f35" d="M149 228H300L315 235H136Z" />
      <path fill="none" stroke={renovated ? '#a47742' : '#6c6358'} strokeWidth="7" d="M249 226V185a22 22 0 0 0-44 0V197" />
      <path fill="none" stroke="#f7e9cc" strokeWidth="2" d="M250 226V185a23 23 0 0 0-46 0V197" />
      <ellipse cx="586" cy="228" rx="90" ry="4" fill="#39251e" opacity=".26" />
      {renovated ? (
        <>
          <path fill="url(#vr-oak-new)" d="M574 225V182Q574 175 590 175V152a7 7 0 0 1 14 0V175Q620 175 620 182V225Z" />
          <rect x="605" y="183" width="44" height="44" rx="6" fill="#95582f" />
          <path fill="none" stroke="#434a2b" strokeWidth="2" d="M536 211Q523 172 500 167M538 202Q545 160 571 159M535 205L534 156" />
          <path fill="#58623e" d="M534 168Q519 155 531 141Q544 155 534 168M514 174Q508 158 490 163Q496 177 514 174M552 170Q579 165 580 151Q555 151 552 170M543 190Q566 188 567 177Q545 173 543 190M526 190Q504 188 502 178Q520 177 526 190" />
          <path fill="#8e965b" d="M538 185Q533 165 550 156Q554 174 538 185M527 181Q510 168 517 155Q536 166 527 181" />
          <path fill="#c4b5a0" d="M513 197H558L552 226Q537 230 520 226Z" />
          <path fill="#fff1c9" opacity=".15" d="M720 0H760V119L453 379H294ZM760 154V239L593 379H489Z" />
        </>
      ) : (
        <g fill="#beb095" stroke="#745139" strokeWidth="3">
          <rect x="546" y="176" width="34" height="52" rx="6" />
          <rect x="586" y="192" width="34" height="36" rx="6" />
          <path d="M544 183H582M584 199H622" />
        </g>
      )}
      <path fill={'url(#vr-light-' + finish + ')'} d="M0 0H760V480H0Z" />
    </svg>
  )
}
