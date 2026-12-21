import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../contexts/LanguageContext'
import { useSiteSettings } from '../contexts/SiteSettingsContext'
import { C } from '../contexts/ThemeContext'
import HomeQuote from './HomeQuote'
import { architectureMetrics, buildingGuide } from '../lib/architectureBuild.js'
import { plotBrief, plotMessage } from '../lib/serviceBrief.js'
import { installHomeMotion } from '../lib/homeMotion.js'
import WorkGallery from '../components/WorkGallery'
import api from '../lib/api'
import usePageContent from '../lib/usePageContent'
import { computeBands, sectionBackground } from '../lib/pageContentResolve'
import { serviceMeta } from '../lib/serviceMeta.js'
import useSeo from '../lib/useSeo'
import './interiorDesign.css'
import './architecture.css'


const SECTION_ORDER = ['showroom', 'process', 'services', 'stats', 'cta']
const DEFAULT_BANDS = {
  showroom: 'light',
  process: 'dark',
  services: 'light',
  stats: 'dark',
  cta: 'light',
}
const SECTION_BG = {
  showroom: C.softWhite,
  process: C.charcoal,
  services: C.softWhite,
  stats: '#252523',
  cta: C.marble,
}
const CANONICAL_BG = { dark: C.charcoal, light: C.softWhite }

// An empty response is an editorial decision. A failed request is recoverable.
function useArchitectureGallery(enabled) {
  const [{ status, images }, setGallery] = useState({ status: 'loading', images: [] })

  useEffect(() => {
    if (!enabled || status !== 'loading') return
    const controller = new AbortController()
    const { signal } = controller
    let timer

    async function load(retry = false) {
      try {
        const { data } = await api.get('/showroom/architecture', { signal, timeout: retry ? 20000 : 10000 })
        if (signal.aborted) return
        if (data?.success === false || !Array.isArray(data?.images)) throw new Error('Invalid gallery response')
        const visible = data.images.filter(item => item?.visible !== false && typeof item?.url === 'string' && item.url.trim())
        setGallery({ status: visible.length ? 'ready' : 'empty', images: visible })
      } catch (error) {
        if (signal.aborted) return
        const code = error.response?.status
        if (!retry && (!code || code === 408 || code >= 500)) {
          timer = window.setTimeout(() => load(true), 650)
          return
        }
        setGallery({ status: 'failed', images: [] })
      }
    }

    load()
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [enabled, status])

  function retryGallery() {
    setGallery({ status: 'loading', images: [] })
  }

  useEffect(() => {
    if (!enabled || status !== 'failed') return
    window.addEventListener('online', retryGallery)
    return () => window.removeEventListener('online', retryGallery)
  }, [enabled, status])

  return { status, images, retryGallery }
}

export default function ArchitecturePage() {
  const { t, language } = useLanguage()
  const p = t.architecturePage
  const { get: cms, isSectionVisible, sections } = usePageContent('architecture')
  const heading = cms('heroHeading', p.h1)
  const subtitle = cms('heroSubtitle', p.subtitle)
  useSeo({
    title: t.seo.architecture,
    description: t.seoDescriptions.architecture,
    language,
    path: '/architecture',
    ...serviceMeta('architecture', heading, subtitle),
  })

  const { settings } = useSiteSettings()
  const showroomEnabled = isSectionVisible('showroom') && settings?.showroomEnabled?.architecture !== false
  const { status, images, retryGallery } = useArchitectureGallery(showroomEnabled)
  const hasGallery = showroomEnabled && status !== 'empty'
  const [draft, setDraft] = useState(null)
  const brief = plotBrief(language)
  const scope = buildingGuide(language).scope
  const metrics = architectureMetrics(language, import.meta.env.VITE_ARCHITECTURE_NUMBERS, false)
  const withFigures = metrics.length > 0 && isSectionVisible('stats')
  // A missing figures feed leaves the light scope and enquiry form together.
  const order = withFigures ? SECTION_ORDER : SECTION_ORDER.filter(key => key !== 'stats')
  const bands = computeBands(order, DEFAULT_BANDS, { ...sections, showroom: hasGallery })
  const bandFor = key => bands[key] || DEFAULT_BANDS[key]
  const bg = key => sectionBackground(key, bandFor(key), DEFAULT_BANDS, SECTION_BG, CANONICAL_BG)
  const fg = key => bandFor(key) === 'dark' ? C.textLight : C.charcoal
  const figuresRef = useRef(null)
  useEffect(() => {
    if (withFigures) return installHomeMotion(figuresRef.current)
  }, [withFigures, language])

  return (
    <div className="vk-service-page vi-page va-page" lang={language}>
      <section className="vk-service-hero vi-hero">
        <img className="vi-hero-photo" src="/images/architectureHero.webp" alt="" fetchPriority="high" width="1672" height="941" />
        <div className="vi-wrap">
          <div className="vi-intro">
            <p className="vi-label">{cms('heroLabel', p.label)}</p>
            <h1>{heading}</h1>
            <p className="vi-subtitle">{subtitle}</p>
            <div className="vi-actions">
              <Link to="/contact?interest=architecture" className="vi-button vi-primary">
                {cms('heroCtaPrimary', p.ctaPrimary)}
              </Link>
              {hasGallery && (
                <a href="#architecture-portfolio" className="vi-button vi-secondary">
                  {cms('heroCtaSecondary', p.ctaSecondary)}<span aria-hidden="true">↓</span>
                </a>
              )}
            </div>
          </div>
        </div>
        {isSectionVisible('services') && <span className="vk-scroll-cue va-cue" aria-hidden="true">{p.scroll}</span>}
      </section>

      {hasGallery && (
        <section id="architecture-portfolio" className="vi-band" data-tone={bandFor('showroom')}
          style={{ backgroundColor: bg('showroom'), color: fg('showroom') }}>
          <div className="vi-wrap">
            <div className="vi-heading">
              <div>
                <p className="vi-label">{cms('showroomLabel', p.showroomLabel)}</p>
                <h2>{cms('showroomHeading', p.showroomHeading)}</h2>
              </div>
            </div>
            {status === 'ready' ? (
              <div className="vi-gallery" dir="ltr" data-total={images.length}>
                <WorkGallery service="architecture" images={images} dark={bandFor('showroom') === 'dark'} />
              </div>
            ) : (
              <div className="va-gallery-state">
                <p role="status">{status === 'loading'
                  ? t.adminPages.projects.loadingProjects
                  : t.errorBoundary.sectionFailed.replace('{section}', p.showroomHeading)}</p>
                {status === 'failed' && (
                  <button type="button" className="vi-button vi-primary" onClick={retryGallery}>
                    {t.errorBoundary.retry}
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {isSectionVisible('process') && (
        <section className="vi-band va-process" data-tone={bandFor('process')}
          style={{ backgroundColor: bg('process'), color: fg('process') }}>
          <div className="vi-wrap">
            <p className="vi-label">{cms('processLabel', p.processLabel)}</p>
            <h2>{cms('processHeading', p.processHeading)}</h2>
            <ol role="list">
              {p.processSteps.map((label, i) => (
                <li key={i}>
                  <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  {cms(`processStep${i + 1}`, label)}
                </li>
              ))}
            </ol>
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
                    <h3>{cms(`service${i + 1}Title`, scope?.[i]?.[0] ?? svc.title)}</h3>
                    <p>{cms(`service${i + 1}Desc`, scope?.[i]?.[1] ?? svc.desc)}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {withFigures && (
        <section ref={figuresRef} lang={language} aria-label={t.accessibility?.statsSection}
          className="vi-band va-stats" data-tone={bandFor('stats')}
          style={{ backgroundColor: bg('stats'), color: fg('stats') }}>
          <div className="vi-wrap">
            <dl className="vk-figures">
              {metrics.map(({ number, label, formatted, percent, unit }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd dir="ltr" aria-label={formatted + (unit ? ' ' + unit : '')}>
                    <span data-count={number} data-percent={percent ? 'true' : 'false'}>{formatted}</span>
                    {unit && <small>{unit}</small>}
                  </dd>
                </div>
              ))}
            </dl>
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
            </div>
            <form className="va-plot" data-intro={brief.intro} autoComplete="off"
              onSubmit={event => {
                event.preventDefault()
                setDraft(plotMessage(event.currentTarget))
              }}>
              <fieldset>
                <legend>{brief.title}</legend>
                <p>{brief.hint}</p>
                <div className="va-inputs">
                  {brief.fields.map(({ name, label, placeholder, mode }) => (
                    <label key={name}>
                      <span>{label}</span>
                      <input name={name} data-caption={label} placeholder={placeholder}
                        type="text" inputMode={mode} maxLength={mode === 'text' ? 100 : 20} dir="auto" />
                    </label>
                  ))}
                </div>
              </fieldset>
              <button type="submit" aria-haspopup="dialog" className="vi-button vi-primary">
                {cms('ctaBtn', p.ctaBtn)}
              </button>
            </form>
            {draft && <HomeQuote requested="architecture" architectureMessage={draft} onClose={() => setDraft(null)} />}
          </div>
        </section>
      )}
    </div>
  )
}
