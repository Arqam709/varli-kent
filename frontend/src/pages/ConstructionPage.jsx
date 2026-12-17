import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import ConstructionClipViewer from '../components/three/ConstructionClipViewer'
import ShowroomCarousel from '../components/ShowroomCarousel'
import ServiceBrief from '../components/ServiceBrief'
import HomeQuote from './HomeQuote'
import api from '../lib/api'
import { enquiryCopy } from '../lib/enquiry'
import { useLanguage } from '../contexts/LanguageContext'
import usePageContent from '../lib/usePageContent'
import { sectionBackground } from '../lib/pageContentResolve'
import { useSiteSettings } from '../contexts/SiteSettingsContext'
import { C } from '../contexts/ThemeContext'
import useSeo from '../lib/useSeo'
import { serviceMeta } from '../lib/serviceMeta.js'
import './interiorDesign.css'
import './construction.css'

const showSamples = import.meta.env.DEV || import.meta.env.VITE_VERCEL_ENV === 'preview'

// Progress of the sample project shown until a featured project exists. The
// phase names beside these figures are constructionPage.phases, in this order.
const SAMPLE_PHASE_PROGRESS = [100, 100, 78, 55, 30, 0]

const SECTION_ORDER = ['viewer', 'services', 'process', 'seismic', 'showroom', 'cta']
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
  const [images, setImages] = useState([])
  const [showQuote, setShowQuote] = useState(false)
  const viewerEnabled = isSectionVisible('viewer')
  const showroomEnabled = isSectionVisible('showroom') && settings?.showroomEnabled?.construction !== false
  const renewalEnabled = isSectionVisible('services') && isSectionVisible('cta')

  useEffect(() => {
    if (loading || !viewerEnabled) return
    const controller = new AbortController()
    const { signal } = controller
    api.get('/projects/featured', { signal })
      .then(({ data }) => { if (!signal.aborted) setProject(data?.project || null) })
      .catch(() => { if (!signal.aborted) setProject(null) })
    return () => controller.abort()
  }, [loading, viewerEnabled])

  useEffect(() => {
    if (loading || !showroomEnabled) return
    const controller = new AbortController()
    const { signal } = controller
    api.get('/showroom/construction', { signal })
      .then(({ data }) => {
        if (signal.aborted) return
        setImages(Array.isArray(data?.images) ? data.images.filter(item => item?.visible !== false && typeof item?.url === 'string' && item.url.trim()) : [])
      })
      .catch(() => { if (!signal.aborted) setImages([]) })
    return () => controller.abort()
  }, [loading, showroomEnabled])

  const { services, processSteps, seismicItems } = p

  // Never fill gaps in a real project's timeline with demonstration data.
  const sample = showSamples && !project
  const phases = Array.isArray(project?.phases) ? project.phases : []
  const activePhases = sample
    ? p.phases.map((label, i) => ({ label, pct: SAMPLE_PHASE_PROGRESS[i] ?? 0 }))
    : phases.filter(phase => phase?.label && Number.isFinite(phase.pct) && phase.pct >= 0 && phase.pct <= 100)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  const projectName = project?.name || p.sampleProject.name
  const projectCompletion = (sample || project?.completion) ? project?.completion || p.sampleProject.completion : null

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
          <div className="vi-wrap vc-split">
            <div>
              <p className="vi-label">{cms('viewerLabel', p.viewerLabel)}</p>
              <h2>{cms('viewerHeading', p.viewerHeading)}</h2>
              <p className="vc-desc">{cms('viewerDesc', p.viewerDesc)}</p>
            </div>
            <div className="vc-model" dir="ltr">
              <ConstructionClipViewer height="clamp(23rem, 31vw, 30rem)" />
            </div>
          </div>

          {activePhases.length > 0 && (project?.name || sample) && (
            <section className="vi-wrap vc-split vc-track">
              <div>
                <p className="vi-label">{sample ? (enquiryCopy[language] || enquiryCopy.en).sample : cms('progressLabel', p.progressLabel)}</p>
                <h2>{projectName}</h2>
                {projectCompletion && <p className="vc-desc">{cms('completionLabel', p.completionLabel)} {projectCompletion}</p>}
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
            </section>
          )}
        </div>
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
                      <button type="button" className="vi-text-link vc-renewal" aria-haspopup="dialog"
                        data-quote="renewal" onClick={() => setShowQuote(true)}>
                        {t.homeExtras.renewalCta} <span aria-hidden="true">↗</span>
                      </button>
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

      {showroomEnabled && images.length > 0 && (
        <section className="vi-band" data-tone={bandFor('showroom')}
          style={{ backgroundColor: bg('showroom'), color: fg('showroom') }}>
          <div className="vi-wrap">
            <div className="vi-heading">
              <div>
                <p className="vi-label">{cms('showroomLabel', p.showroomLabel)}</p>
                <h2>{cms('showroomHeading', p.showroomHeading)}</h2>
              </div>
            </div>
            <div className="vi-gallery" dir="ltr" data-total={images.length}>
              <ShowroomCarousel images={images} loading={false}
                bgColor={bg('showroom')} dark={bandFor('showroom') === 'dark'} />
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
