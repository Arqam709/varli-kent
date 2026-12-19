import { lazy, Suspense, useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { renewalCopy } from '../lib/renewalCopy.js'
import { buildingGuide, constructionLayers } from '../lib/architectureBuild.js'
import ServiceBrief from '../components/ServiceBrief'
import WorkGallery from '../components/WorkGallery'
import HomeQuote from './HomeQuote'
import api from '../lib/api'
import { useLanguage } from '../contexts/LanguageContext'
import usePageContent from '../lib/usePageContent'
import { sectionBackground } from '../lib/pageContentResolve'
import { useSiteSettings } from '../contexts/SiteSettingsContext'
import { C } from '../contexts/ThemeContext'
import useSeo from '../lib/useSeo'
import { serviceMeta } from '../lib/serviceMeta.js'
import './interiorDesign.css'
import './construction.css'

const ConstructionClipViewer = lazy(() => import('../components/three/ConstructionClipViewer'))

// Keep the projected faces stable while scrubbing. The drawing order already
// runs bottom to top, so columns land before the slab they support.
function diagramPieces(layers) {
  const totals = new Map()
  const next = new Map()
  for (const { from } of layers) totals.set(from, (totals.get(from) || 0) + 1)
  return layers.map(({ from, to, faces }) => {
    const i = next.get(from) || 0
    next.set(from, i + 1)
    return {
      from, to,
      style: {
        '--vc-lag': Math.round(120 * i / Math.max(1, totals.get(from) - 1)) + 'ms',
        '--vc-shift': i === 0 ? '0px' : i % 2 ? '-16px' : '16px',
      },
      paths: faces.map((face, n) => <path key={n} {...face} />),
    }
  })
}
const pieces = diagramPieces(constructionLayers())

function ConstructionDiagram({ guide, heading, label, description, viewerTitle }) {
  const [{ step, moving }, setStage] = useState({ step: 2, moving: null })
  // On jumps, animate just the destination's new pieces (or the departing
  // stage in reverse). Never queue intermediate stages behind the slider.
  const select = next => setStage(current => next === current.step ? current :
    { step: next, moving: Math.max(next, current.step) })
  const [viewModel, setViewModel] = useState(false)
  const stages = guide.steps
  const last = stages.length - 1
  const number = i => String(i + 1).padStart(2, '0')
  return (
    <div className="vi-wrap vc-split">
      <div>
        <p className="vi-label">{label}</p>
        <h2>{heading}</h2>
        <p className="vc-desc">{description}</p>
        <ol className="vc-steps" aria-label={heading}>
          {stages.map(([title], i) => (
            <li key={i}>
              <button type="button" data-vc-step={i} onClick={() => select(i)} aria-pressed={step === i}>
                <span aria-hidden="true">{number(i)}</span><span>{title}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div>
        <figure className="vc-diagram">
          <b aria-hidden="true" dir="ltr">{number(step)} / {number(last)}</b>
          <svg viewBox="0 0 512 320" aria-hidden="true" fill="none" strokeLinejoin="round" strokeWidth="1.1">
            {pieces.map(({ from, to, style, paths }, i) => (
              <g key={i} data-vc-from={from} data-vc-to={to} style={style}
                className={from === moving ? 'vc-piece' : undefined}
                visibility={from <= step && step <= to ? 'visible' : 'hidden'}>
                {paths}
              </g>
            ))}
          </svg>
          <figcaption aria-live="polite" aria-atomic="true">
            {stages.map(([title, text], i) => (
              <div key={i} data-vc-caption={i} hidden={step !== i}>
                <strong>{title}</strong>
                <span>{text}</span>
              </div>
            ))}
          </figcaption>
          <div className="vc-controls" dir="ltr">
            <button type="button" disabled={step === 0} aria-label={stages[Math.max(0, step-1)][0]}
              onClick={() => select(step-1)}>←</button>
            <input type="range" min="0" max={last} step="1" value={step} aria-label={heading}
              aria-valuetext={stages[step][0]} onChange={event => select(Number(event.target.value))} />
            <button type="button" disabled={step === last} aria-label={stages[Math.min(last, step+1)][0]}
              onClick={() => select(step+1)}>→</button>
          </div>
        </figure>
        <details className="vc-webgl" onToggle={event => setViewModel(event.currentTarget.open)}>
          <summary>{viewerTitle}</summary>
          <div className="vc-model" dir="ltr">
            {viewModel && (
              <Suspense fallback={<p role="status">{viewerTitle}…</p>}>
                <ConstructionClipViewer height="clamp(23rem, 31vw, 30rem)" />
              </Suspense>
            )}
          </div>
        </details>
      </div>
    </div>
  )
}

const SECTION_ORDER = ['viewer', 'showroom', 'services', 'process', 'seismic', 'cta']
const DEFAULT_BANDS = {
  viewer: 'light',
  services: 'light',
  process: 'dark',
  seismic: 'light',
  showroom: 'dark',
  cta: 'light',
}

const SECTION_BG = {
  viewer: C.softWhite,
  services: C.softWhite,
  process: C.charcoal,
  seismic: C.softWhite,
  showroom: C.charcoal,
  cta: C.softWhite,
}
const CANONICAL_BG = { dark: C.charcoal, light: C.softWhite }

export default function ConstructionPage() {
  const { t, language } = useLanguage()
  const p = t.constructionPage
  const { get: cms, isSectionVisible, bandFor, loading } = usePageContent('construction', SECTION_ORDER, DEFAULT_BANDS)
  const bg = (key) => sectionBackground(key, bandFor(key), DEFAULT_BANDS, SECTION_BG, CANONICAL_BG)
  const fg = (key) => (bandFor(key) === 'dark' ? C.textLight : C.charcoal)
  const heading = cms('heroHeading', p.h1)
  const subtitle = cms('heroSubtitle', p.subtitle)
  useSeo({
    title: t.seo.construction,
    description: t.seoDescriptions.construction,
    language,
    path: '/construction',
    ...serviceMeta('construction', heading, subtitle),
  })

  const { settings } = useSiteSettings()
  const [project, setProject] = useState(null)
  const [showQuote, setShowQuote] = useState(false)
  const viewerEnabled = isSectionVisible('viewer')
  const trackEnabled = viewerEnabled && isSectionVisible('showroom') && settings?.showroomEnabled?.construction !== false
  const renewalEnabled = isSectionVisible('services') && isSectionVisible('cta')
  const galleryEnabled = isSectionVisible('showroom') && settings?.showroomEnabled?.construction !== false
  const [images, setImages] = useState([])

  useEffect(() => {
    if (loading || !trackEnabled) return
    const controller = new AbortController()
    const { signal } = controller
    api.get('/projects/featured', { signal })
      .then(({ data }) => { if (!signal.aborted) setProject(data?.project || null) })
      .catch(() => { if (!signal.aborted) setProject(null) })
    return () => controller.abort()
  }, [loading, trackEnabled])

  // The admin-managed construction gallery, as on the other service pages.
  useEffect(() => {
    if (loading || !galleryEnabled) return
    const controller = new AbortController()
    const { signal } = controller
    api.get('/showroom/construction', { signal })
      .then(({ data }) => {
        if (signal.aborted) return
        const gallery = Array.isArray(data?.images) ? data.images : []
        setImages(gallery.filter(item => item?.visible !== false && typeof item?.url === 'string' && item.url.trim()))
      })
      .catch(() => { if (!signal.aborted) setImages([]) })
    return () => controller.abort()
  }, [loading, galleryEnabled])

  const { services, processSteps, seismicItems } = p
  const guide = buildingGuide(language)
  // Keep the editor's optional progress card for a published project only.
  // No progress figures are invented.
  const activePhases = Array.isArray(project?.phases)
    ? project.phases.filter(phase => phase?.label && Number.isFinite(phase.pct) && phase.pct >= 0 && phase.pct <= 100)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    : []

  return (
    <div className="vk-service-page vi-page" lang={language}>
      <section className="vk-service-hero vi-hero">
        <img className="vi-hero-photo" src="/images/constructionHero.webp" alt="" fetchPriority="high" width="1860" height="846" />
        <div className="vi-wrap">
          <div className="vi-intro">
            <p className="vi-label">{cms('heroLabel', p.label)}</p>
            <h1>{heading}</h1>
            <p className="vi-subtitle">{subtitle}</p>
            <div className="vi-actions">
              <Link to="/contact?interest=construction" className="vi-button vi-primary">
                {cms('heroCtaPrimary', p.ctaPrimary)}<span aria-hidden="true">↗</span>
              </Link>
              {viewerEnabled && (
                <a href="#progress" className="vi-button vi-secondary">
                  {cms('heroCtaSecondary', p.ctaSecondary)}<span aria-hidden="true">↓</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {viewerEnabled && (
        <div id="progress" className="vi-band vc-viewer" data-tone={bandFor('viewer')}
          style={{ backgroundColor: bg('viewer'), color: fg('viewer') }}>
          <ConstructionDiagram guide={guide} viewerTitle={p.viewer.viewModel}
            label={cms('viewerLabel', p.viewerLabel)}
            heading={cms('viewerHeading', p.viewerHeading)}
            description={cms('viewerDesc', guide.intro)} />

          {trackEnabled && activePhases.length > 0 && project?.name && (
            <section className="vi-band vc-track" data-tone={bandFor('showroom')}
              style={{ backgroundColor: bg('showroom'), color: fg('showroom') }}>
              <div className="vi-wrap vc-split">
                <div>
                  <p className="vi-label">{cms('progressLabel', p.progressLabel)}</p>
                  <h2>{project.name}</h2>
                  {project.completion && <p className="vc-desc">{cms('completionLabel', p.completionLabel)} {project.completion}</p>}
                </div>
                <ul className="vc-phases">
                  {activePhases.map((phase, i) => (
                    <li key={phase._id || i}>
                      <span>{phase.label}</span>
                      <bdi dir="ltr">{phase.pct}%</bdi>
                      <div aria-hidden="true"><span style={{ width: phase.pct + '%' }} /></div>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}
        </div>
      )}

      {galleryEnabled && images.length > 0 && (
        <section id="construction-portfolio" className="vi-band" data-tone={bandFor('showroom')}
          style={{ backgroundColor: bg('showroom'), color: fg('showroom') }}>
          <div className="vi-wrap">
            <div className="vi-heading">
              <div>
                <p className="vi-label">{cms('showroomLabel', p.showroomLabel)}</p>
                <h2>{cms('showroomHeading', p.showroomHeading)}</h2>
              </div>
            </div>
            <div className="vi-gallery" dir="ltr" data-total={images.length}>
              <WorkGallery service="construction" images={images} dark={bandFor('showroom') === 'dark'} />
            </div>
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
              {services.map((svc, i) => (
                <article key={svc.num}>
                  <span aria-hidden="true">{svc.num}</span>
                  <div>
                    <h3>{svc.title}</h3>
                    <p>{svc.desc}</p>
                    {i === 0 && renewalEnabled && (
                      <div className="flex flex-wrap gap-x-5">
                        <Link to="/kentsel-donusum-kat-karsiligi" className="vi-text-link vc-renewal">
                          {renewalCopy(language).details} <span aria-hidden="true">→</span>
                        </Link>
                        <button type="button" className="vi-text-link vc-renewal" aria-haspopup="dialog"
                          data-quote="renewal" onClick={() => setShowQuote(true)}>
                          {t.homeExtras.renewalCta} <span aria-hidden="true">↗</span>
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {isSectionVisible('process') && (
        <section className="vi-band vc-process" data-tone={bandFor('process')}
          style={{ backgroundColor: bg('process'), color: fg('process') }}>
          <div className="vi-wrap">
            <p className="vi-label">{cms('processLabel', p.processLabel)}</p>
            <h2>{cms('processHeading', p.processHeading)}</h2>
            <ol>
              {processSteps.map(({ step, label }) => (
                <li key={step}>
                  <span aria-hidden="true">{step}</span>
                  {label}
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {isSectionVisible('seismic') && (
        <section className="vi-band vc-site" data-tone={bandFor('seismic')}
          style={{ backgroundColor: bg('seismic'), color: fg('seismic') }}>
          <div className="vi-wrap">
            <div className="vc-site-heading">
              <div>
                <p className="vi-label">{cms('seismicLabel', p.seismicLabel)}</p>
                <h2>{cms('seismicHeading', p.seismicHeading)}</h2>
              </div>
              <p className="vc-desc">{cms('seismicBody', p.seismicBody)}</p>
            </div>
            <ul>
              {seismicItems.map(item => (
                <li key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </li>
              ))}
            </ul>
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
              <Link to="/contact?interest=construction" className="vi-button vi-primary">
                {cms('ctaBtn', p.ctaBtn)}<span aria-hidden="true">↗</span>
              </Link>
            </div>
            <ServiceBrief language={language} service="construction" color={fg('cta')} />
          </div>
        </section>
      )}
      {renewalEnabled && showQuote && <HomeQuote requested="renewal" onClose={() => setShowQuote(false)} />}
    </div>
  )
}
