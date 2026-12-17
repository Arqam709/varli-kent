import { enquiryCopy } from '../lib/enquiry'
import ServiceBrief from '../components/ServiceBrief'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import ConstructionClipViewer from '../components/three/ConstructionClipViewer'
import ShowroomCarousel from '../components/ShowroomCarousel'
import api from '../lib/api'
import { useLanguage } from '../contexts/LanguageContext'
import usePageContent from '../lib/usePageContent'
import { sectionBackground } from '../lib/pageContentResolve'
import { useSiteSettings } from '../contexts/SiteSettingsContext'
import { C } from '../contexts/ThemeContext'
import useSeo from '../lib/useSeo'

const showSamples = import.meta.env.DEV || import.meta.env.VITE_VERCEL_ENV === 'preview'

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' } } }
const stagger = { visible: { transition: { staggerChildren: 0.12 } } }

// Progress of the sample project shown until a featured project exists. The
// phase names beside these figures are constructionPage.phases, in this order.
const SAMPLE_PHASE_PROGRESS = [100, 100, 78, 55, 30, 0]

const GoldDivider = () => (
  <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, var(--vk-gold) 25%, var(--vk-gold) 75%, transparent)', opacity: 0.5 }} />
)

const Glow = () => (
  <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse 90% 55% at 50% 0%, rgba(var(--vk-green-rgb), 0.22) 0%, transparent 65%)' }} />
)

const SECTION_ORDER = ['viewer', 'services', 'process', 'seismic', 'showroom', 'cta']
const DEFAULT_BANDS = {
  viewer: 'light',
  services: 'light',
  process: 'dark',
  seismic: 'light',
  showroom: 'dark',
  cta: 'light',
}

// Exact colours rendered today; used verbatim while a section keeps its band.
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
  useSeo({
    title: t.seo.construction,
    description: t.seoDescriptions.construction,
    language,
    path: '/construction',
  })
  const p = t.constructionPage
  const { get: cms, isSectionVisible, bandFor } = usePageContent('construction', SECTION_ORDER, DEFAULT_BANDS)
  const bg = (key) => sectionBackground(key, bandFor(key), DEFAULT_BANDS, SECTION_BG, CANONICAL_BG)
  const fg = (key) => (bandFor(key) === 'dark' ? C.textLight : C.charcoal)
  const fgMuted = (key) => (bandFor(key) === 'dark' ? C.mutedOnDark : C.muted)
  const { settings } = useSiteSettings()
  const [project, setProject] = useState(null)
  const [images, setImages] = useState([])
  const [loadingImages, setLoadingImages] = useState(true)

  useEffect(() => {
    api.get('/projects/featured').then(res => { if (res.data.project) setProject(res.data.project) }).catch(() => {})
    api.get('/showroom/construction')
      .then(r => setImages(Array.isArray(r.data?.images) ? r.data.images.filter(item => item?.visible !== false && item?.url) : []))
      .catch(() => setImages([]))
      .finally(() => setLoadingImages(false))
  }, [])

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
  const showroomEnabled = settings?.showroomEnabled?.construction !== false && images.length > 0

  return (
    <div className="vk-service-page" style={{ minHeight: '100vh' }}>

      {/* 1. Hero – DARK */}
      <section style={{ backgroundColor: C.charcoal, position: 'relative', overflow: 'hidden' }}
        className="vk-service-hero relative flex flex-col items-center justify-center px-6 text-center overflow-hidden">
        <Glow />
        <div className="absolute inset-0 blueprint-grid opacity-10 pointer-events-none" />
        <motion.div initial="hidden" animate="visible" variants={stagger}
          className="relative z-10 flex flex-col items-center gap-6 max-w-4xl">
          <motion.p variants={fadeUp} style={{ letterSpacing: '0.25em', color: C.gold, fontSize: '0.75rem', textTransform: 'uppercase' }}>
            {cms('heroLabel', p.label)}
          </motion.p>
          <motion.h1 variants={fadeUp}>
            {cms('heroHeading', p.h1)}
          </motion.h1>
          <motion.p variants={fadeUp} className="max-w-lg text-lg leading-relaxed" style={{ color: 'rgba(246,243,237,0.83)' }}>{cms('heroSubtitle', p.subtitle)}</motion.p>
          <motion.div variants={fadeUp} className="w-full flex flex-wrap gap-3 justify-center mt-2">
            <Link to="/contact?interest=construction" style={{ backgroundColor: C.gold, color: '#000000' }}
              className="px-8 py-3 font-semibold tracking-wider uppercase text-sm transition-opacity hover:opacity-90">
              {cms('heroCtaPrimary', p.ctaPrimary)}
            </Link>
            {isSectionVisible('viewer') && <a href="#progress" className="px-8 py-3 border border-white/20 text-white tracking-wider uppercase text-sm hover:border-white/50 transition-colors">
              {cms('heroCtaSecondary', p.ctaSecondary)}
            </a>}
          </motion.div>
        </motion.div>
        <div className="vk-scroll-cue mt-10 flex flex-col items-center gap-2 z-10">
          <span className="text-xs tracking-[0.3em] uppercase" style={{ color: 'rgba(246,243,237,0.72)' }}>{p.scroll}</span>
          <motion.div
            animate={{ scaleY: [0, 1], opacity: [0, 1, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ width: 1, height: 48, backgroundColor: C.gold, transformOrigin: 'top' }}
          />
        </div>
      </section>

      {isSectionVisible('viewer') && <GoldDivider />}

      {/* 2. Construction Viewer + Progress – LIGHT */}
      {isSectionVisible('viewer') && (
      <div id="progress" style={{ scrollMarginTop: '5.5rem', backgroundColor: bg('viewer'), position: 'relative', overflow: 'hidden' }}>
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ duration: 0.8 }} viewport={{ once: true }}
          className="relative z-10">
          <div className="text-center px-6 py-14">
            <p style={{ color: bandFor('viewer') === 'dark' ? C.gold : C.deepGreen, letterSpacing: '0.24em', fontSize: '0.76rem', textTransform: 'uppercase' }} className="mb-3">{cms('viewerLabel', p.viewerLabel)}</p>
            <h2 style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(1.5rem, 3.5vw, 2.2rem)', color: fg('viewer') }}>{cms('viewerHeading', p.viewerHeading)}</h2>
            <p className="max-w-xl mx-auto mt-4 leading-relaxed" style={{ color: fgMuted('viewer') }}>{cms('viewerDesc', p.viewerDesc)}</p>
          </div>
          <ConstructionClipViewer />
        </motion.div>

        {/* Project Progress */}
        {activePhases.length > 0 && (project?.name || sample) && (
        <section className="py-16 md:py-28 px-6 relative z-10">
          <div className="max-w-2xl mx-auto">
            <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
              style={{ color: bandFor('viewer') === 'dark' ? C.gold : C.deepGreen, letterSpacing: '0.24em', fontSize: '0.76rem', textTransform: 'uppercase' }} className="mb-3">
              {sample ? (enquiryCopy[language] || enquiryCopy.en).sample : cms('progressLabel', p.progressLabel)}
            </motion.p>
            <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}
              style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(1.3rem, 3vw, 1.8rem)', color: fg('viewer'), marginBottom: '0.5rem' }}>
              {projectName}
            </motion.h2>
            {projectCompletion && <p className="text-sm mb-6 tracking-wide" style={{ color: fgMuted('viewer') }}>{cms('completionLabel', p.completionLabel)} {projectCompletion}</p>}
            <div className="space-y-6 mt-8">
              {activePhases.map((phase, i) => (
                <motion.div key={phase.label} initial={{ opacity: 0, x: -16 }} whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.5 }}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm" style={{ color: phase.pct === 100 ? fg('viewer') : fgMuted('viewer') }}>{phase.label}</span>
                    <span className="text-sm font-mono" style={{ color: phase.pct > 0 ? fg('viewer') : fgMuted('viewer') }}>{phase.pct}%</span>
                  </div>
                  <div className="h-px w-full overflow-hidden" style={{ backgroundColor: 'rgba(var(--vk-dark-rgb), 0.10)' }}>
                    <motion.div
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: phase.pct / 100 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.2, delay: i * 0.1, ease: 'easeOut' }}
                      style={{ transformOrigin: 'left', backgroundColor: phase.pct === 100 ? C.green : C.gold, height: '1px' }}
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
        )}
      </div>

      )}

      {isSectionVisible('services') && <GoldDivider />}

      {/* 3. Services – WHITE */}
      {isSectionVisible('services') && (
      <section style={{ backgroundColor: bg('services'), color: fg('services'), position: 'relative' }} className="py-16 md:py-28 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
            style={{ color: bandFor('services') === 'dark' ? C.gold : C.deepGreen, letterSpacing: '0.24em', fontSize: '0.76rem', textTransform: 'uppercase' }} className="mb-3">
            {cms('servicesLabel', p.servicesLabel)}
          </motion.p>
          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}
            style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(1.6rem, 4vw, 2.5rem)', color: fg('services'), marginBottom: '3rem' }}>
            {cms('servicesHeading', p.servicesHeading)}
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {services.map((svc, i) => (
              <motion.div key={svc.num} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.1 }}
                className="p-8 rounded-xl transition-colors"
                style={bandFor('services') === 'dark'
                  ? { backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }
                  : { backgroundColor: '#fff', border: '1px solid rgba(var(--vk-green-rgb), 0.15)' }}>
                <div aria-hidden="true" className="vk-service-no" style={{ color: bandFor('services') === 'dark' ? C.gold : C.deepGreen }}>{svc.num}</div>
                <h3 style={{ fontFamily: 'Cinzel, serif', fontSize: '1.1rem', color: fg('services') }} className="mb-3">{svc.title}</h3>
                <p style={{ color: fgMuted('services') }} className="leading-relaxed">{svc.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      )}

      {isSectionVisible('process') && <GoldDivider />}

      {/* 4. Process Timeline – DARK */}
      {isSectionVisible('process') && (
      <section style={{ backgroundColor: bg('process'), position: 'relative', overflow: 'hidden' }} className="py-16 md:py-28 px-6">
        <Glow />
        <div className="max-w-5xl mx-auto relative z-10">
          <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
            style={{ color: bandFor('process') === 'dark' ? C.gold : C.deepGreen, letterSpacing: '0.24em', fontSize: '0.76rem', textTransform: 'uppercase' }} className="mb-3 text-center">
            {cms('processLabel', p.processLabel)}
          </motion.p>
          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}
            style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(1.4rem, 3.5vw, 2rem)', color: fg('process'), marginBottom: '4rem' }} className="text-center">
            {cms('processHeading', p.processHeading)}
          </motion.h2>
          <div className="relative grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
            <div className="absolute hidden lg:block top-4 left-0 right-0 h-px" style={{ backgroundColor: bandFor('process') === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(var(--vk-dark-rgb),0.08)' }} />
            {processSteps.map((s, i) => (
              <motion.div key={s.step || i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.12 }}
                className="flex flex-col items-center gap-3 relative z-10 flex-1">
                <div className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-mono"
                  style={{ backgroundColor: C.gold, color: '#000' }}>{s.step}</div>
                <span className="text-xs tracking-wider text-center uppercase" style={{ color: fgMuted('process') }}>{s.label}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      )}

      {isSectionVisible('seismic') && <GoldDivider />}

      {/* 5. Seismic Safety – WHITE */}
      {isSectionVisible('seismic') && (
      <section style={{ backgroundColor: bg('seismic'), color: fg('seismic'), position: 'relative' }} className="py-16 md:py-28 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
            style={{ color: bandFor('seismic') === 'dark' ? C.gold : C.deepGreen, letterSpacing: '0.24em', fontSize: '0.76rem', textTransform: 'uppercase' }} className="mb-3">
            {cms('seismicLabel', p.seismicLabel)}
          </motion.p>
          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}
            style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(1.6rem, 4vw, 2.5rem)', color: fg('seismic'), marginBottom: '1.5rem' }}>
            {cms('seismicHeading', p.seismicHeading)}
          </motion.h2>
          <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
            style={{ color: fgMuted('seismic') }} className="max-w-2xl leading-relaxed mb-12">
            {cms('seismicBody', p.seismicBody)}
          </motion.p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {seismicItems.map((item, i) => (
              <motion.div key={item.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.5 }}
                className="p-7 rounded-xl" style={bandFor('seismic') === 'dark'
                  ? { backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }
                  : { backgroundColor: '#fff', border: '1px solid rgba(var(--vk-green-rgb), 0.12)' }}>
                <h3 style={{ fontFamily: 'Cinzel, serif', fontSize: '1rem', color: fg('seismic') }} className="mb-3">{item.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: fgMuted('seismic') }}>{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      )}

      {showroomEnabled && isSectionVisible('showroom') && <GoldDivider />}

      {/* 6. Showroom – DARK */}
      {isSectionVisible('showroom') && showroomEnabled && (
        <section style={{ backgroundColor: bg('showroom'), position: 'relative', overflow: 'hidden' }} className="py-20 px-6">
          <Glow />
          <div className="max-w-6xl mx-auto relative z-10">
            <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
              style={{ color: bandFor('showroom') === 'dark' ? C.gold : C.deepGreen, letterSpacing: '0.24em', fontSize: '0.76rem', textTransform: 'uppercase' }} className="mb-3 text-center">
              {cms('showroomLabel', p.showroomLabel)}
            </motion.p>
            <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}
              style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(1.5rem, 3.5vw, 2.2rem)', color: fg('showroom'), marginBottom: '2.5rem', textAlign: 'center' }}>
              {cms('showroomHeading', p.showroomHeading)}
            </motion.h2>
            <ShowroomCarousel images={images} loading={loadingImages} bgColor={bg('showroom')} dark={bandFor('showroom') === 'dark'} />
          </div>
        </section>
      )}

      {isSectionVisible('cta') && <GoldDivider />}

      {/* 7. CTA – LIGHT */}
      {isSectionVisible('cta') && (
      <section style={{ backgroundColor: bg('cta'), position: 'relative', overflow: 'hidden' }} className="py-14 md:py-24 text-center px-6">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}
          className="relative z-10">
          <h2 style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(1.4rem, 3.5vw, 2rem)', color: fg('cta') }} className="mb-4">{cms('ctaHeading', p.ctaHeading)}</h2>
          <p style={{ color: fgMuted('cta') }} className="max-w-md mx-auto">{cms('ctaBody', p.ctaBody)}</p>
          <ServiceBrief language={language} service="construction" color={fg('cta')} />
          <Link to="/contact?interest=construction" style={bandFor('cta') === 'dark' ? { backgroundColor: C.gold, color: C.goldText } : { backgroundColor: C.charcoal, color: '#ffffff' }}
            className="inline-block px-10 py-4 text-sm font-semibold uppercase tracking-wider hover:opacity-80 transition-opacity">
            {cms('ctaBtn', p.ctaBtn)}
          </Link>
        </motion.div>
      </section>
      )}

    </div>
  )
}
