import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../contexts/LanguageContext'
import { useSiteSettings } from '../contexts/SiteSettingsContext'
import { C } from '../contexts/ThemeContext'
import ServiceBrief from '../components/ServiceBrief'
import ShowroomCarousel from '../components/ShowroomCarousel'
import api from '../lib/api'
import { enquiryCopy } from '../lib/enquiry'
import usePageContent from '../lib/usePageContent'
import { sectionBackground } from '../lib/pageContentResolve'
import { serviceMeta } from '../lib/serviceMeta.js'
import useSeo from '../lib/useSeo'
import './interiorDesign.css'
import './architecture.css'

const showSamples = import.meta.env.DEV || import.meta.env.VITE_VERCEL_ENV === 'preview'

const SECTION_ORDER = ['showroom', 'stats', 'services', 'process', 'cta']
const DEFAULT_BANDS = {
  showroom: 'light',
  stats: 'dark',
  services: 'light',
  process: 'dark',
  cta: 'light',
}
const SECTION_BG = {
  showroom: C.softWhite,
  stats: '#252523',
  services: C.softWhite,
  process: C.charcoal,
  cta: C.softWhite,
}
const CANONICAL_BG = { dark: C.charcoal, light: C.softWhite }

export default function ArchitecturePage() {
  const { t, language } = useLanguage()
  const p = t.architecturePage
  const { get: cms, isSectionVisible, bandFor } = usePageContent('architecture', SECTION_ORDER, DEFAULT_BANDS)
  const bg = (key) => sectionBackground(key, bandFor(key), DEFAULT_BANDS, SECTION_BG, CANONICAL_BG)
  const fg = (key) => (bandFor(key) === 'dark' ? C.textLight : C.charcoal)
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
  const [images, setImages] = useState([])
  const showroomEnabled = isSectionVisible('showroom') && settings?.showroomEnabled?.architecture !== false
  useEffect(() => {
    if (!showroomEnabled) return
    const controller = new AbortController()
    const { signal } = controller
    api.get('/showroom/architecture', { signal })
      .then(({ data }) => {
        if (signal.aborted) return
        const gallery = Array.isArray(data?.images) ? data.images : []
        setImages(gallery.filter(item => item?.visible !== false && typeof item?.url === 'string' && item.url.trim()))
      })
      .catch(() => { if (!signal.aborted) setImages([]) })
    return () => controller.abort()
  }, [showroomEnabled])

  const hasGallery = showroomEnabled && images.length > 0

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
                {cms('heroCtaPrimary', p.ctaPrimary)}<span aria-hidden="true">↗</span>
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
            <div className="vi-gallery" dir="ltr" data-total={images.length}>
              <ShowroomCarousel images={images} loading={false}
                bgColor={bg('showroom')} dark={bandFor('showroom') === 'dark'} />
            </div>
          </div>
        </section>
      )}

      {showSamples && isSectionVisible('stats') && (
        <section className="vi-band va-stats" data-example="" data-tone={bandFor('stats')}
          style={{ backgroundColor: bg('stats'), color: fg('stats') }}>
          <div className="vi-wrap">
            <p className="vi-label">{(enquiryCopy[language] || enquiryCopy.en).sample}</p>
            <dl>
              {[
                { number: '200+', label: p.stats.projects },
                { number: '10+', label: p.stats.years },
                { number: null, label: p.stats.awards },
                { number: Intl.NumberFormat(language, { style: 'percent' }).format(0.97), label: p.stats.satisfaction },
              ].filter(stat => stat.number != null).map(stat => (
                <div key={stat.label}>
                  <dt>{stat.label}</dt>
                  <dd dir="auto">{stat.number}</dd>
                </div>
              ))}
            </dl>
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

      {isSectionVisible('cta') && (
        <section className="vi-band vi-last" data-tone={bandFor('cta')}
          style={{ backgroundColor: bg('cta'), color: fg('cta') }}>
          <div className="vi-wrap">
            <div>
              <h2>{cms('ctaHeading', p.ctaHeading)}</h2>
              <p>{cms('ctaBody', p.ctaBody)}</p>
              <Link to="/contact?interest=architecture" className="vi-button vi-primary">
                {cms('ctaBtn', p.ctaBtn)}<span aria-hidden="true">↗</span>
              </Link>
            </div>
            <ServiceBrief language={language} service="architecture" color={fg('cta')} />
          </div>
        </section>
      )}
    </div>
  )
}
