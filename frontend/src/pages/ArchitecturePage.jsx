import { enquiryCopy } from '../lib/enquiry'
import ServiceBrief from '../components/ServiceBrief'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useLanguage } from '../contexts/LanguageContext'
import usePageContent from '../lib/usePageContent'
import { sectionBackground } from '../lib/pageContentResolve'
import { useSiteSettings } from '../contexts/SiteSettingsContext'
import { C } from '../contexts/ThemeContext'
import ShowroomCarousel from '../components/ShowroomCarousel'
import api from '../lib/api'
import useSeo from '../lib/useSeo'

const showSamples = import.meta.env.DEV || import.meta.env.VITE_VERCEL_ENV === 'preview'

const fadeUp = (delay = 0) => ({
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut', delay } },
})

const GoldDivider = () => (
  <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, var(--vk-gold) 25%, var(--vk-gold) 75%, transparent)', opacity: 0.5 }} />
)

const DarkGlow = () => (
  <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse 90% 55% at 50% 0%, rgba(var(--vk-green-rgb), 0.22) 0%, transparent 65%)' }} />
)

// Section order and bands read off this file's own JSX, top to bottom.
// With every section visible these reproduce the current design exactly;
// bandFor only departs from them to repair an adjacency clash caused by
// hiding a section.
const SECTION_ORDER = ['showroom', 'stats', 'services', 'process', 'cta']
const DEFAULT_BANDS = {
  showroom: 'light',
  stats: 'dark',
  services: 'light',
  process: 'dark',
  cta: 'light',
}

// The exact colour each section renders today. While a section keeps its
// designed band these are used verbatim, so nothing changes visually until an
// admin actually hides something.
const SECTION_BG = {
  showroom: C.softWhite,
  stats: '#252523',
  services: C.softWhite,
  process: C.charcoal,
  cta: C.softWhite,
}

// Only reached when computeBands flips a section to repair a clash.
const CANONICAL_BG = { dark: C.charcoal, light: C.softWhite }

export default function ArchitecturePage() {
  const { t, language } = useLanguage()
  useSeo({
    title: t.seo.architecture,
    description: t.seoDescriptions.architecture,
    language,
    path: '/architecture',
  })
  const p = t.architecturePage
  const { get: cms, isSectionVisible, bandFor } = usePageContent('architecture', SECTION_ORDER, DEFAULT_BANDS)
  const bg = (key) => sectionBackground(key, bandFor(key), DEFAULT_BANDS, SECTION_BG, CANONICAL_BG)
  const fg = (key) => (bandFor(key) === 'dark' ? C.textLight : C.charcoal)
  const fgMuted = (key) => (bandFor(key) === 'dark' ? C.mutedOnDark : C.muted)
  const { settings } = useSiteSettings()
  const [images, setImages] = useState([])
  const [loadingImages, setLoadingImages] = useState(true)

  useEffect(() => {
    api.get('/showroom/architecture')
      .then(r => setImages(Array.isArray(r.data?.images) ? r.data.images.filter(item => item?.visible !== false && item?.url) : []))
      .catch(() => setImages([]))
      .finally(() => setLoadingImages(false))
  }, [])

  const showroomEnabled = settings?.showroomEnabled?.architecture !== false && images.length > 0

  return (
    <div className="vk-service-page" style={{ backgroundColor: C.charcoal, minHeight: '100vh' }}>

      {/* 1. Hero – DARK */}
      <section className="vk-service-hero relative flex flex-col items-center justify-center px-6 text-center overflow-hidden"
        style={{ backgroundColor: C.charcoal, position: 'relative', overflow: 'hidden' }}>
        <DarkGlow />
        <div className="absolute inset-0 blueprint-grid opacity-20 pointer-events-none" />
        <motion.div
          initial="hidden" animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.12 } } }}
          className="relative z-10 flex flex-col items-center gap-6 max-w-4xl"
        >
          <motion.p variants={fadeUp(0)} style={{ letterSpacing: '0.25em', color: C.gold, fontSize: '0.75rem', textTransform: 'uppercase' }}>
            {cms('heroLabel', p.label)}
          </motion.p>
          <motion.h1 variants={fadeUp(0.1)}>
            {cms('heroHeading', p.h1)}
          </motion.h1>
          <motion.p variants={fadeUp(0.2)} className="max-w-lg text-lg leading-relaxed" style={{ color: 'rgba(246,243,237,0.83)' }}>
            {cms('heroSubtitle', p.subtitle)}
          </motion.p>
          <motion.div variants={fadeUp(0.3)} className="w-full flex flex-wrap gap-3 justify-center mt-2">
            <Link to="/contact?interest=architecture" style={{ backgroundColor: C.gold, color: '#000000' }}
              className="px-8 py-3 font-semibold tracking-wider uppercase text-sm transition-opacity hover:opacity-90">
              {cms('heroCtaPrimary', p.ctaPrimary)}
            </Link>
            {showroomEnabled && isSectionVisible('showroom') && (
              <a href="#architecture-portfolio" className="px-8 py-3 border border-white/20 text-white tracking-wider uppercase text-sm hover:border-white/50 transition-colors">
                {cms('heroCtaSecondary', p.ctaSecondary)}
              </a>
            )}
          </motion.div>
        </motion.div>
        <div className="vk-scroll-cue mt-10 flex flex-col items-center gap-2">
          <span className="text-xs tracking-[0.3em] uppercase" style={{ color: 'rgba(246,243,237,0.72)' }}>{p.scroll}</span>
          <motion.div
            animate={{ scaleY: [0, 1], opacity: [0, 1, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ width: 1, height: 48, backgroundColor: C.gold, transformOrigin: 'top' }}
          />
        </div>
      </section>

      {showroomEnabled && isSectionVisible('showroom') && <GoldDivider />}

      {/* 2. Showroom – WHITE */}
      {isSectionVisible('showroom') && showroomEnabled && (
        <section id="architecture-portfolio" style={{ scrollMarginTop: '5rem', backgroundColor: bg('showroom'), color: fg('showroom'), position: 'relative' }} className="py-20 px-6">
          <div className="max-w-6xl mx-auto">
            <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
              style={{ color: bandFor('showroom') === 'dark' ? C.gold : C.deepGreen, letterSpacing: '0.24em', fontSize: '0.76rem', textTransform: 'uppercase' }} className="mb-3 text-center">
              {cms('showroomLabel', p.showroomLabel || 'Our Work')}
            </motion.p>
            <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}
              style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(1.5rem, 3.5vw, 2.2rem)', color: fg('showroom'), marginBottom: '2.5rem', textAlign: 'center' }}>
              {cms('showroomHeading', p.showroomHeading || 'Architecture Showcase')}
            </motion.h2>
            <ShowroomCarousel images={images} loading={loadingImages} bgColor={bg('showroom')} dark={bandFor('showroom') === 'dark'} />
          </div>
        </section>
      )}

      {showSamples && isSectionVisible('stats') && <GoldDivider />}

      {/* 3. Stats Bar – GREY */}
      {showSamples && isSectionVisible('stats') && (
      <section style={{ backgroundColor: bg('stats'), position: 'relative' }} className="py-16">
        <p className="text-center mb-6 text-sm" style={{ color: fg('stats') }}>{(enquiryCopy[language] || enquiryCopy.en).sample}</p>
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-3 gap-10 text-center">
          {[
            { number: '200+', label: p.stats.projects },
            { number: '10+', label: p.stats.years },
            { number: null, label: p.stats.awards },
            { number: Intl.NumberFormat(language, { style: 'percent' }).format(0.97), label: p.stats.satisfaction },
          ].filter(stat => stat.number != null).map(stat => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} viewport={{ once: true }}>
              <div style={{ fontFamily: 'Cinzel, serif', color: fg('stats'), fontSize: 'clamp(1.6rem, 4vw, 2.5rem)', fontWeight: 700 }}>{stat.number}</div>
              <div className="text-xs tracking-widest uppercase mt-1" style={{ color: fgMuted('stats') }}>{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>
      )}

      {isSectionVisible('services') && <GoldDivider />}

      {/* 4. Services – WHITE */}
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
            {p.services.map((svc, i) => (
              <motion.div key={svc.num} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: i * 0.1 }} viewport={{ once: true }}
                className="relative p-8 rounded-xl transition-colors"
                style={bandFor('services') === 'dark'
                  ? { backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }
                  : { backgroundColor: '#fff', border: '1px solid rgba(var(--vk-green-rgb), 0.15)' }}>
                <div aria-hidden="true" className="vk-service-no" style={{ color: bandFor('services') === 'dark' ? C.gold : C.deepGreen }}>{svc.num}</div>
                <h3 style={{ fontFamily: 'Cinzel, serif', fontSize: '1.1rem', color: fg('services') }} className="mb-3">{cms(`service${i + 1}Title`, svc.title)}</h3>
                <p style={{ color: fgMuted('services') }} className="leading-relaxed">{cms(`service${i + 1}Desc`, svc.desc)}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      )}

      {isSectionVisible('process') && <GoldDivider />}

      {/* 5. Process Timeline – DARK */}
      {isSectionVisible('process') && (
      <section style={{ backgroundColor: bg('process'), position: 'relative', overflow: 'hidden' }} className="py-16 md:py-28 px-6">
        <DarkGlow />
        <div className="relative z-10 max-w-5xl mx-auto">
          <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
            style={{ color: bandFor('process') === 'dark' ? C.gold : C.deepGreen, letterSpacing: '0.24em', fontSize: '0.76rem', textTransform: 'uppercase' }} className="mb-3 text-center">
            {cms('processLabel', p.processLabel)}
          </motion.p>
          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}
            style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(1.6rem, 4vw, 2.5rem)', color: fg('process'), marginBottom: '4rem', textAlign: 'center' }}>
            {cms('processHeading', p.processHeading)}
          </motion.h2>
          <div className="relative">
            <div className="absolute top-4 left-0 right-0 hidden md:block" style={{ height: 1, backgroundColor: bandFor('process') === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(var(--vk-dark-rgb),0.08)' }} />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {p.processSteps.map((label, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: i * 0.12 }} viewport={{ once: true }}
                  className="flex flex-col items-center text-center">
                  <div style={{
                    width: 32, height: 32, borderRadius: '50%', border: `1px solid ${C.gold}`,
                    backgroundColor: C.charcoal, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'Cinzel, serif', color: C.gold, fontSize: '0.8rem',
                    marginBottom: '1.5rem', position: 'relative', zIndex: 1,
                  }}>{i + 1}</div>
                  <p style={{ color: fgMuted('process') }} className="text-sm leading-snug">{cms(`processStep${i + 1}`, label)}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>
      )}

      {isSectionVisible('cta') && <GoldDivider />}

      {/* 6. CTA – LIGHT */}
      {isSectionVisible('cta') && (
      <section style={{ backgroundColor: bg('cta'), position: 'relative', overflow: 'hidden' }} className="py-14 md:py-24 px-6 text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} viewport={{ once: true }} className="relative z-10 max-w-xl mx-auto">
          <h2 style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(1.6rem, 4vw, 2.5rem)', color: fg('cta'), marginBottom: '1rem' }}>{cms('ctaHeading', p.ctaHeading)}</h2>
          <p style={{ color: fgMuted('cta') }} className="text-lg">{cms('ctaBody', p.ctaBody)}</p>
          <ServiceBrief language={language} service="architecture" color={fg('cta')} />
          <Link to="/contact?interest=architecture" style={bandFor('cta') === 'dark' ? { backgroundColor: C.gold, color: C.goldText } : { backgroundColor: C.charcoal, color: '#ffffff' }}
            className="inline-block px-10 py-4 font-semibold tracking-wider uppercase text-sm hover:opacity-80 transition-opacity">
            {cms('ctaBtn', p.ctaBtn)}
          </Link>
        </motion.div>
      </section>
      )}

    </div>
  )
}
