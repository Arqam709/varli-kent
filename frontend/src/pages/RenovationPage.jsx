import HomeQuote from './HomeQuote'
import useRoomStudio from '../lib/useRoomStudio'
import { RoomSelector, FinishChoices, RoomPreview } from '../components/RoomControls'
import { roomQuote } from '../lib/roomDesign.js'
import { studioPage } from '../lib/interiorStudio.js'
import { renovationShowroom } from '../lib/renovationPortfolio.js'
import { enquiryCopy } from '../lib/enquiry.js'
import ServiceBrief from '../components/ServiceBrief'
import { useCallback, useState, useEffect, useMemo } from 'react'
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
  const { room, setRoom, select, fields, colors, Scene, near, retry, reset, light } = useRoomStudio(
    'kitchen', p, materials, wallFinishes, floorFinishes,
  )
  const mood = LIGHTING_MOOD_CONFIGS[light]
  const changeRoom = useCallback(next => {
    if (next === room) return
    setRoom(next)
    setReveal(next === 'bathroom' ? 26 : 50)
  }, [room, setRoom])
  const changeFinish = useCallback((key, item) => {
    select(key, item)
    // The vanity sits on the left. Reveal it as soon as its colour changes.
    const limit = key === 'vanity' ? 8 : 50
    setReveal(position => Math.min(position, limit))
  }, [select])

  return (
    <div ref={near} className="vr-studio">
      <figure>
        <RoomSelector room={room} setRoom={changeRoom} copy={p.rooms} groupLabel={p.studioHeading} />
        <div className="vk-room-slider vr-slider">
          <RoomPreview Scene={Scene} />
          <div className="vr-result" style={{ clipPath: `inset(0 0 0 ${reveal}%)`, filter: mood.filter }}>
            <RoomPreview Scene={Scene} colors={colors} />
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
        <figcaption>{retry ? <button type="button" onClick={retry}>{p.rooms.retry}</button> : p.dragLabel}</figcaption>
      </figure>
      <div className="vr-tools">
        {fields.map(field => (
          <FinishChoices key={field.name} {...field} customLabel={p.customLabel} select={changeFinish} renovation />
        ))}
        <fieldset className="vr-lighting">
          <legend>{p.lightingLabel}</legend>
          <div className="vr-moods">
            {LIGHTING_MOOD_CONFIGS.map(({ id, filter, tint }, i) => (
              <button key={id} type="button" aria-pressed={i === light} data-filter={filter} data-tint={tint}
                onClick={() => changeFinish('light', i)}>
                {p.lightingMoods[i]}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="vr-actions">
          <button type="button" className="vi-text-link" data-vr-reset=""
            onClick={() => { reset(); setReveal(room === 'bathroom' ? 26 : 50) }}>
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
          renovationMessage={[
            greeting, '', p.h1, roomQuote(p.rooms[room], fields), p.lightingLabel + ' · ' + p.lightingMoods[light],
          ].join('\n')} />
      )}
    </div>
  )
}
