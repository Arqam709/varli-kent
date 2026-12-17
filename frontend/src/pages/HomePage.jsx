import { useState, useEffect, useRef } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import api from '../lib/api'
import PropertyCard from '../components/PropertyCard'
import { useSiteSettings } from '../contexts/SiteSettingsContext'
import { homeContacts, projectInfo, isListingPlatform } from '../lib/homeShowcase.js'
import { homeUI, serviceInterest } from '../lib/homeUI.js'
import { installHomeMotion } from '../lib/homeMotion.js'
import { homeExamples } from '../lib/homeExamples.js'
import HomeExamplePage from './HomeExamplePage'
import { serviceHighlights } from '../lib/homeHighlights.js'
import ProjectViewer from './ProjectViewer'
import HomeQuote from './HomeQuote'
import useHomeProjects from './useHomeProjects'
import { useLanguage } from '../contexts/LanguageContext'
import usePageContent from '../lib/usePageContent'
import { sectionBackground } from '../lib/pageContentResolve'
import { C } from '../contexts/ThemeContext'
import useSeo from '../lib/useSeo'
import { enquiryCopy, revisedCopy } from '../lib/enquiry'
import './homeEnquiry.css'
import './homeSections.css'
import './homePortfolio.css'

gsap.registerPlugin(ScrollTrigger)

/* ─── Motion variants ──────────────────────────────────────────────────────── */
const ease = [0.16, 1, 0.3, 1]
const slideUp    = (d = 0, y = 60) => ({ hidden: { opacity: 0, y }, show: { opacity: 1, y: 0, transition: { duration: 0.85, ease, delay: d } } })
const slideLeft  = (d = 0)         => ({ hidden: { opacity: 0, x: -60 }, show: { opacity: 1, x: 0, transition: { duration: 0.85, ease, delay: d } } })
const slideRight = (d = 0)         => ({ hidden: { opacity: 0, x:  60 }, show: { opacity: 1, x: 0, transition: { duration: 0.85, ease, delay: d } } })
const clipReveal = (d = 0)         => ({ hidden: { clipPath: 'inset(100% 0 0 0)', opacity: 0 }, show: { clipPath: 'inset(0% 0 0 0)', opacity: 1, transition: { duration: 0.85, ease, delay: d } } })
const fadeIn     = (d = 0)         => ({ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.7, delay: d } } })
const stagger    = (s = 0.1)       => ({ hidden: {}, show: { transition: { staggerChildren: s } } })

const useMotionVariants = () => {
  const reduce = useReducedMotion()
  if (reduce) {
    const inst = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0 } } }
    return { slideUp: () => inst, slideLeft: () => inst, slideRight: () => inst, clipReveal: () => inst, fadeIn: () => inst, stagger: () => ({ hidden: {}, show: {} }) }
  }
  return { slideUp, slideLeft, slideRight, clipReveal, fadeIn, stagger }
}

const vp = { once: true, margin: '-60px' }

/* ─── Helpers ──────────────────────────────────────────────────────────────── */
// Illustrative only. Production has no metrics until the team verifies the figures.
const showSamples = import.meta.env.DEV || import.meta.env.VITE_VERCEL_ENV === 'preview'
const metrics = showSamples ? { projects: '200+', clients: '500+', years: '10+', satisfaction: 97 } : null

const GoldRule = ({ dark = false, className = '' }) => (
  <div className={`flex items-center justify-center gap-3 ${className}`}>
    <div style={{ width: 48, height: 1, background: 'linear-gradient(to right, transparent, rgba(var(--vk-gold-rgb), 0.7))' }} />
    <div style={{ width: 64, height: 1, backgroundColor: C.gold, opacity: 0.95 }} />
    <div style={{ width: 48, height: 1, background: 'linear-gradient(to left, transparent, rgba(var(--vk-gold-rgb), 0.7))' }} />
  </div>
)

const SectionLabel = ({ children, dark = false }) => (
  <p style={{ color: dark ? C.gold : C.green, letterSpacing: '0.5em', fontSize: '0.62rem', fontWeight: 600, textTransform: 'uppercase' }} className="mb-4">
    {children}
  </p>
)

const SVC_ICONS = {
  realestate:   <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l9-9 9 9M5 10v9a1 1 0 001 1h4v-6h4v6h4a1 1 0 001-1v-9" /></svg>,
  architecture: <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>,
  construction: <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 17v-1a9 9 0 0 1 6-8.5M15 7.5A9 9 0 0 1 21 16v1M9 13V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v7M3 17h18a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-1a1 1 0 0 1 1-1Z" /></svg>,
  renovation:   <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 3h12a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM17 6h3a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-8a1 1 0 0 0-1 1v2M10 15h2a.5.5 0 0 1 .5.5v5a1.5 1.5 0 0 1-3 0v-5a.5.5 0 0 1 .5-.5Z" /></svg>,
  interior:     <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" /></svg>,
}
const SVC_KEYS  = ['architecture', 'interior', 'renovation', 'construction', 'realestate']
const SVC_HREFS = { realestate: '/properties', architecture: '/architecture', construction: '/construction', renovation: '/renovation', interior: '/interior-design' }

// Same order as the page. Renewal is an independent band with its own colours.
const SECTION_ORDER = ['stats', 'about', 'trust', 'partners', 'testimonials', 'services', 'projects', 'process', 'browse', 'featured', 'cta']
const DEFAULT_BANDS = {
  services: 'dark', projects: 'light', stats: 'light', about: 'light', trust: 'light',
  process: 'dark', partners: 'dark', testimonials: 'dark', browse: 'light', featured: 'light', cta: 'dark',
}
const SECTION_BG = {
  services: C.charcoal, projects: C.marble, stats: C.softWhite, about: C.softWhite, trust: C.softWhite,
  process: C.charcoal, partners: C.charcoal, testimonials: C.charcoal, browse: C.softWhite, featured: C.marble, cta: C.charcoal,
}
const CANONICAL_BG = { dark: C.charcoal, light: C.softWhite }

function PinnedHero({ t, cms, language, prefersReducedMotion, showServices, onQuote }) {
  const copy = enquiryCopy[language] || enquiryCopy.en
  const title = [
    revisedCopy(cms('heroHeading1', t.hero.heading1), copy.heading[0], t.hero.heading1, 'Tasarlıyoruz, İnşa Ediyoruz'),
    revisedCopy(cms('heroHeading2', t.hero.heading2), copy.heading[1], t.hero.heading2),
    revisedCopy(cms('heroHeading3', t.hero.heading3), copy.heading[2], t.hero.heading3),
  ]
  const place = revisedCopy(cms('heroLabel', t.hero.label), 'İstanbul · Beylikdüzü', t.hero.label)
  const quote = revisedCopy(cms('heroCtaPrimary', t.hero.ctaPrimary), t.constructionPage.ctaPrimary,
    t.hero.ctaPrimary, 'Hizmetleri Keşfedin', 'Explore Services')

  const sectionRef  = useRef(null)
  const bgRef       = useRef(null)
  const overlayRef  = useRef(null)
  const headlineRef = useRef(null)
  const subRef      = useRef(null)
  const servicesRef = useRef(null)
  const brandRef    = useRef(null)
  const taglineRef  = useRef(null)
  const fogRef      = useRef(null)
  const scrollRef   = useRef(null)

  useEffect(() => {
    if (prefersReducedMotion) return
    const section = sectionRef.current
    const ctx = gsap.matchMedia()
    // On a short screen scroll the complete grid into view first. The hero
    // stays in document flow until its bottom reaches the viewport bottom.
    ctx.add({ wide: '(min-width: 981px)', all: 'all' }, ({ conditions }) => {
      const wide = conditions.wide
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: () => section.offsetHeight > window.innerHeight ? 'bottom bottom' : 'top top',
          end: wide ? '+=200%' : '+=105%',
          scrub: wide ? 1.4 : 0.72,
          pin: true,
          anticipatePin: 1,
        },
      })
      tl.to(scrollRef.current,   { opacity: 0, duration: 0.10 }, 0.00)
        .to(headlineRef.current, { opacity: 0, y: -90, duration: 0.30, ease: 'power2.in' }, 0.00)
        .to(subRef.current.previousElementSibling, { opacity: 0, y: -60, duration: 0.24, ease: 'power2.in' }, 0.04)
        .to(subRef.current,      { autoAlpha: 0, y: -60, duration: 0.24, ease: 'power2.in' }, 0.04)
        .to(servicesRef.current, { autoAlpha: 0, y: -40, duration: 0.20, ease: 'power2.in' }, 0.08)
        .to(bgRef.current,       { scale: 1.20, duration: 1.00, ease: 'none' }, 0.00)
        .to(overlayRef.current,  { opacity: 0.85, duration: 0.28 }, 0.28)
        .fromTo(brandRef.current,
          { opacity: 0, y: 70, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.33, ease: 'power3.out' }, 0.29)
        .fromTo(brandRef.current.querySelector('p'),
          { color: 'rgba(246,243,237,0.05)' },
          { color: 'rgba(246,243,237,0.90)', duration: 0.35, ease: 'power2.out' }, 0.29)
        .fromTo(taglineRef.current,
          { opacity: 0, y: 32 },
          { opacity: 1, y: 0, duration: 0.26, ease: 'power3.out' }, 0.40)
        .fromTo(fogRef.current,
          { opacity: 0, y: 50 },
          { opacity: 1, y: 0, duration: 0.36 }, 0.52)
        // Only the foreground fades. Keep the dark image and fog in place.
        .to(brandRef.current,   { opacity: 0, duration: 0.16, ease: 'power1.in' }, 0.86)
        .to(taglineRef.current, { opacity: 0, duration: 0.14 }, 0.86)
      // CMS headings and web fonts can change the height after first paint.
      const first = section.querySelector('.vk-first')
      let lastHeight = first.offsetHeight
      let queued
      if (typeof ResizeObserver === 'undefined') return
      const observer = new ResizeObserver(() => {
        if (first.offsetHeight === lastHeight) return
        lastHeight = first.offsetHeight
        cancelAnimationFrame(queued)
        queued = requestAnimationFrame(() => ScrollTrigger.refresh())
      })
      observer.observe(first)
      return () => {
        cancelAnimationFrame(queued)
        observer.disconnect()
      }
    }, sectionRef)
    return () => ctx.revert()
  }, [prefersReducedMotion, showServices, language])

  return (
    <section ref={sectionRef} className="vk-home-hero" style={{ position: 'relative', overflow: 'hidden', backgroundColor: C.charcoal }}>

      {/* Villa BG */}
      <div ref={bgRef} style={{ position: 'absolute', inset: 0, transformOrigin: 'center', willChange: 'transform' }}>
        <img src={cms('heroImage', '/images/hero-villa.jpg.png')} onError={e => { e.currentTarget.style.display = 'none' }}
          alt={t.hero?.imageAlt} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      </div>

      {/* Gradient overlays */}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(var(--vk-dark-rgb), 0.15) 0%, rgba(var(--vk-dark-rgb), 0.52) 42%, rgba(var(--vk-dark-rgb), 0.97) 100%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(var(--vk-dark-rgb), 0.40) 0%, transparent 28%, transparent 72%, rgba(var(--vk-dark-rgb), 0.40) 100%)', pointerEvents: 'none' }} />

      {/* Animated overlay */}
      <div ref={overlayRef} style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(var(--vk-dark-rgb), 0.45)', opacity: 0.45, pointerEvents: 'none' }} />

      {/* Fog */}
      <div ref={fogRef} style={{
        position: 'absolute', inset: 0, opacity: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse 120% 60% at 50% 100%, rgba(var(--vk-green-rgb), 0.32) 0%, transparent 65%), radial-gradient(ellipse 80% 40% at 20% 80%, rgba(var(--vk-gold-rgb), 0.08) 0%, transparent 60%)',
        filter: 'blur(2px)',
      }} />

      {/* Stage 1 — headline content */}
      <div className="vk-first" style={{ paddingTop: 'clamp(3.5rem, 12vh, 9rem)', paddingBottom: 'clamp(3.5rem, 10vh, 7rem)' }}>

        <div ref={headlineRef} style={{ willChange: 'transform, opacity' }}>
          <h1 style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(1.7rem, 5vw, 4.2rem)', lineHeight: 1.14, fontWeight: 700, color: C.marble, textShadow: '0 2px 18px rgba(0,0,0,0.45)', maxWidth: 'min(94vw, 960px)' }}>
            {title[0]}<br />
            {title[1]}{' '}{title[2]}
          </h1>
        </div>

        <GoldRule dark className="my-4 sm:my-5" />

        <div ref={subRef} style={{ willChange: 'transform, opacity' }}>
          <p className="vk-place" dir="ltr">{place}</p>
          <button type="button" className="vk-quote" aria-haspopup="dialog" onClick={() => onQuote('general')}>
            {quote}
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12h17m-7-7 7 7-7 7" />
            </svg>
          </button>
        </div>

        <div ref={servicesRef} className="vk-shortcuts" hidden={!showServices}>
          <p className="vk-choices-title" id="home-services-label">
            {language === 'tr' ? 'Hizmetlerimiz' : t.nav.services}
          </p>
          <nav aria-labelledby="home-services-label">
            {SVC_KEYS.map(key => (
              <Link key={key} to={SVC_HREFS[key]} className="vk-shortcut">
                <span aria-hidden="true">{SVC_ICONS[key]}</span>
                {t.services.items[key].label}
                <svg className="vk-forward" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 19 19 5M6 5h13v13" />
                </svg>
              </Link>
            ))}
          </nav>
        </div>

        {/* Scroll cue — lives inside the same centered flow as the rest of
            the hero content, so however tall the translated heading turns
            out to be, this always sits right after it with a fixed gap
            instead of floating at an independent, collision-prone offset.
            (Transplanted from the donor hero, which already solved this.) */}
        <div ref={scrollRef} className="vk-scroll-cue" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', marginTop: 'clamp(1.5rem, 4vh, 3rem)' }}>
          <span style={{ fontSize: '0.58rem', letterSpacing: '0.4em', textTransform: 'uppercase', color: 'rgba(246,243,237,0.35)' }}>{t.hero?.scroll || 'Scroll'}</span>
          <div style={{ width: 1, height: 44, backgroundColor: C.gold, opacity: 0.65, animation: 'vk-pulse 1.8s ease-in-out infinite' }} />
        </div>
      </div>

      {/* Stage 3 — Brand reveal */}
      <div ref={brandRef} className="vk-brand-reveal" aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: 0, pointerEvents: 'none', textAlign: 'center', padding: '0 1.5rem' }}>
        {/*
          Sized so the whole wordmark always fits, with margin to spare.

          Measured from the real Cinzel 700 metrics rather than guessed:
          V A R L I K E N T advance to 6.117em, and CSS letter-spacing adds
          0.12em after EVERY character including the last, so the rendered
          line is 6.117 + 9 x 0.12 = 7.197em wide. That multiplier is what
          makes the font-size ceiling load-bearing:

            clamp(4rem, 16vw, 14rem)  ->  224px x 7.197 = 1612px
                                          overflows every viewport below
                                          1612 + 48px padding, i.e. 115% of
                                          a 1366 screen -- the word was
                                          clipped outside the hero.

            clamp(2rem, 9vw, 8rem)    ->  64.8% of the viewport across the
                                          vw band and 48% once the 8rem
                                          ceiling engages above 1422px.

          9vw is not arbitrary: 7.197 x 9 = 64.8, so the slope IS the
          percentage of the viewport the word occupies. Changing the
          tracking below changes that multiplier and must be re-measured.

          whiteSpace: 'nowrap' is safe precisely because the width is
          bounded -- it is what keeps the wordmark on one line rather than
          breaking mid-brand, and it can stay only while the maths above
          holds.
        */}
        <p style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(2rem, 9vw, 8rem)', fontWeight: 700, letterSpacing: '0.12em', color: 'rgba(246,243,237,0.05)', lineHeight: 1, userSelect: 'none', whiteSpace: 'nowrap' }}>
          VARLIKENT
        </p>
        <div ref={taglineRef} style={{ opacity: 0, marginTop: '1.5rem', willChange: 'transform, opacity' }}>
          <p style={{ color: C.gold, fontSize: 'clamp(0.58rem, 1.5vw, 0.82rem)', letterSpacing: '0.45em', textTransform: 'uppercase', fontWeight: 500 }}>
            {/* The five service names, from the same labels the service cards use. */}
            {SVC_KEYS
              .map(key => t.services.items[key].label)
              .filter(Boolean)
              .join(' \u00a0·\u00a0 ')}
          </p>
        </div>
      </div>

      {/* Scroll cue */}

      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(to right, transparent, rgba(var(--vk-gold-rgb), 0.33), transparent)' }} />
    </section>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════════════════════════════ */
/* ═══════════════════════════════════════════════════════════════════════════════
   FEATURED PROPERTIES CAROUSEL
   ═══════════════════════════════════════════════════════════════════════════════ */
function useFeaturedCards() {
  const [cards, setCards] = useState(3.4)
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth
      setCards(w < 640 ? 1.05 : w < 1024 ? 2.1 : 3.4)
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])
  return cards
}

function FeaturedCarousel({ loading, featured, t, cms, navigate, C, mv, vp, SectionLabel, bgColor, dark }) {
  const [position, setIdx] = useState(0)
  const cardsVisible = useFeaturedCards()
  const maxIdx = Math.max(0, featured.length - Math.floor(cardsVisible))
  const idx = Math.min(position, maxIdx)
  const showArrows = featured.length > Math.floor(cardsVisible)

  if (loading) return (
    <section style={{ backgroundColor: C.marble, padding: '5rem 0' }}>
      <div className="flex justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-t-transparent" style={{ borderColor: C.green, borderTopColor: 'transparent' }} />
      </div>
    </section>
  )
  if (!featured || featured.length === 0) return null

  const cardWidthPct = 100 / Math.min(featured.length, cardsVisible)
  const gapPx = 24
  const cardWidth = showArrows
    ? `${cardWidthPct}%`
    : `calc(${cardWidthPct}% - ${gapPx * (featured.length - 1) / featured.length}px)`
  const translateX = idx > 0 ? `calc(-${idx} * (${cardWidthPct}% + ${gapPx}px))` : '0'

  return (
    <section aria-label={t.featured?.heading} style={{ backgroundColor: bgColor || C.marble }}>
      <div className="py-20 md:py-28">
        {/* Header */}
        <motion.div initial="hidden" whileInView="show" viewport={vp} variants={{ hidden: {}, show: { transition: { staggerChildren: 0.09 } } }} className="mb-10 md:mb-14 text-center px-4 sm:px-6">
          <motion.div variants={mv.fadeIn()}><SectionLabel dark={dark}>{cms('featuredLabel', t.featured?.label || 'Handpicked')}</SectionLabel></motion.div>
          <div style={{ overflow: 'hidden' }}>
            <motion.h2 variants={mv.clipReveal(0.05)} style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(1.6rem, 4vw, 2.8rem)', color: dark ? C.marble : C.charcoal, margin: 0 }}>
              {cms('featuredHeading', t.featured?.heading || 'Featured Properties')}
            </motion.h2>
          </div>
          <motion.p variants={mv.slideUp(0.12)} className="mx-auto mt-4 text-sm leading-relaxed max-w-lg" style={{ color: dark ? C.mutedOnDark : C.muted }}>
            {cms('featuredSubtitle', t.featured?.subtitle || 'Exclusive homes curated for discerning buyers and renters across Istanbul.')}
          </motion.p>
        </motion.div>

        {/* Carousel */}
        <div className="relative px-4 sm:px-6">
          <div style={{ overflow: 'hidden' }}>
            <div style={{ display: 'flex', gap: gapPx, transform: `translateX(${translateX})`, transition: 'transform 400ms cubic-bezier(0.22,1,0.36,1)', willChange: 'transform' }}>
              {featured.map((p) => (
                <div key={p._id} style={{ flex: `0 0 ${cardWidth}`, minWidth: 0 }}>
                  <PropertyCard property={p} />
                </div>
              ))}
            </div>
          </div>

          {/* Right fog */}
          {showArrows && idx < maxIdx && (
            <div style={{ position: 'absolute', top: 0, right: '1rem', width: '4rem', height: '100%', background: `linear-gradient(to right, transparent, ${bgColor || C.marble})`, pointerEvents: 'none' }} />
          )}
        </div>

        {/* Navigation */}
        {showArrows && (
          <div className="mt-8 flex items-center justify-center gap-4">
            <button onClick={() => setIdx(Math.max(0, idx - 1))} disabled={idx === 0} aria-label={t.common?.previous}
              className="flex h-11 w-11 items-center justify-center rounded-full border transition-all cursor-pointer disabled:opacity-25"
              style={{ borderColor: 'rgba(var(--vk-dark-rgb), 0.2)', backgroundColor: C.charcoal, color: '#fff' }}>
              ←
            </button>
            <span className="text-xs tracking-widest" style={{ color: C.muted }}>{idx + 1} / {maxIdx + 1}</span>
            <button onClick={() => setIdx(Math.min(maxIdx, idx + 1))} disabled={idx >= maxIdx} aria-label={t.common?.next}
              className="flex h-11 w-11 items-center justify-center rounded-full border transition-all cursor-pointer disabled:opacity-25"
              style={{ borderColor: 'rgba(var(--vk-dark-rgb), 0.2)', backgroundColor: C.charcoal, color: '#fff' }}>
              →
            </button>
          </div>
        )}

        {/* View All button */}
        <div className="mt-10 text-center">
          <button onClick={() => navigate('/properties')} className="inline-flex cursor-pointer items-center gap-2 rounded-full px-8 py-3.5 text-xs font-semibold uppercase tracking-widest transition-all duration-300 hover:opacity-85"
            style={{ backgroundColor: '#4b6741', color: '#ffffff' }}>
            {cms('featuredViewAll', t.featured?.viewAll || 'View All Properties')}
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>
    </section>
  )
}

function PartnersMarquee({ partners, nameColor, edgeColor }) {
  const reduce = useReducedMotion()
  if (!partners.length) return null

  const LOOP_THRESHOLD = 5
  const shouldLoop = !reduce && partners.length > LOOP_THRESHOLD
  const track = shouldLoop ? [...partners, ...partners] : partners
  const duration = Math.max(partners.length * 4, 18)
  // Fewer logos get much more room to breathe; the strip only shrinks once
  // there are enough companies that it actually needs to loop.
  const boxSize = partners.length <= 3 ? 152 : partners.length <= 5 ? 128 : partners.length <= 9 ? 104 : 84

  const Logo = ({ pr }) => {
    const inner = (
      <div className="flex flex-col items-center gap-4 px-4 md:px-8 shrink-0">
        {pr.logo && <div className="vk-logo-frame flex items-center justify-center transition-transform duration-300 hover:scale-105" style={{ height: boxSize, width: boxSize * (pr.circular ? 1 : 1.7), maxWidth: '34vw' }}>
          <img
            src={pr.logo} loading="lazy" alt="" onError={e => { e.currentTarget.hidden = true }}
            className={pr.circular ? 'h-full w-full rounded-full object-cover ring-1 ring-black/10' : 'max-h-full max-w-full object-contain'}
          />
        </div>}
        <span className="text-sm md:text-base font-semibold tracking-wide text-center" style={{ color: nameColor, maxWidth: 'min(72vw, 17rem)', overflowWrap: 'anywhere' }}>{pr.name}</span>
      </div>
    )
    return /^https?:\/\//i.test(pr.link) ? (
      <a href={pr.link} target="_blank" rel="noopener noreferrer" className="cursor-pointer">{inner}</a>
    ) : inner
  }

  // The scroll/fan-out motion is a visual device, not text — it must always
  // run left-to-right and lay out in source order, even on the Arabic (RTL)
  // site, otherwise the RTL flex-direction flip fights the translateX
  // keyframes and the whole strip ends up rendering off-screen.
  return (
    <div dir="ltr" className="relative overflow-hidden">
      {shouldLoop && (
        <>
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 md:w-28" style={{ background: `linear-gradient(to right, ${edgeColor}, transparent)` }} />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 md:w-28" style={{ background: `linear-gradient(to left, ${edgeColor}, transparent)` }} />
        </>
      )}
      <div className={shouldLoop ? 'flex w-max' : 'flex flex-wrap items-center justify-center gap-y-10'} style={shouldLoop ? { animation: `vk-marquee ${duration}s linear infinite` } : undefined}>
        {track.map((pr, i) => <Logo key={`${pr._id}-${i}`} pr={pr} />)}
      </div>
    </div>
  )
}

// Decorative elevation for the consultation block. No project data or measurements.
function BuildingStudy() {
  return (
    <svg className="vk-study" viewBox="0 0 470 390" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden="true">
      <g opacity=".36" strokeDasharray="5 6">
        {[62, 123, 184, 245, 306, 367, 428].map(x => <path key={x} d={'M' + x + ' 23v339'} />)}
        {[60, 110, 160, 210, 260, 310].map(y => <path key={y} d={'M21 ' + y + 'h428'} />)}
      </g>
      <path strokeWidth="1.6" d="M14 341H454M62 341V135L245 58l125 44v239M245 58v283M54 131l191-81 133 47-8 5M264 56V33l39 14v25" />
      <path d="M60 135l-6-4m5 8 186-78 127 45M184 341V86M200 341V80M213 341V74M228 341V67M62 136v205M305 341V80" />
      {Array.from({ length: 5 }, (_, i) => {
        const top = 147 + 37 * i
        const apex = 78 + 49 * i
        const side = 122 + 41 * i
        return (
          <g key={i}>
            <path d={`M62 ${top} 245 ${apex} 370 ${side}m0 7-125 ${apex - side}L62 ${top + 7}`} />
            <path d={`M76 ${top + 8}v19l92 ${(apex - top) * .52}v-21ZM106 ${top + 9 + (apex - top) * .23}v19m31 ${(apex - top) * .17}v-20`} />
            <path d={`M259 ${apex + 17}v22l32 ${(side - apex) * .26}v-22ZM318 ${(apex + side) / 2 + 18}v21l39 ${(side - apex) * .31}v-21Z`} />
          </g>
        )
      })}
      <path d="M62 332l183-10 125 8M75 341v-30l93-9v39M114 341v-34M130 341v-35M271 341v-41l20 1v40M320 341v-35l37 4v31M45 363h345M62 354v17m183-17v17m125-17v17" />
      <path opacity=".65" d="M394 340v-5l32-26m-32 13-15-16m15-10 12-24m-12-15 1 83M38 342v-55m-14 5 14 17 10-12" />
      <g strokeWidth=".8"><ellipse cx="397" cy="277" rx="27" ry="55"/><ellipse cx="418" cy="300" rx="22" ry="36"/><ellipse cx="36" cy="302" rx="18" ry="33"/></g>
    </svg>
  )
}

export default function HomePage() {
  const { language } = useLanguage()
  const { hash } = useLocation()
  const content = usePageContent('home', SECTION_ORDER, DEFAULT_BANDS)
  const examples = homeExamples(language)
  const index = examples.items.findIndex(item => hash === '#calisma/' + item.id)
  if (index >= 0 && content.isSectionVisible('projects')) {
    return <HomeExamplePage key={examples.items[index].id} examples={examples} index={index} />
  }
  return <HomeLanding examples={examples} content={content} />
}

function HomeLanding({ examples, content }) {
  const { t, language } = useLanguage()
  useSeo({
    title: t.seo.home,
    description: t.seoDescriptions.home,
    language,
    path: '/',
  })
  const navigate = useNavigate()
  const location = useLocation()
  const ui = homeUI(language)
  const mv       = useMotionVariants()
  const copy = enquiryCopy[language] || enquiryCopy.en
  const { get: cms, isSectionVisible, bandFor, loading: loadingPage } = content
  const bg = (key) => sectionBackground(key, bandFor(key), DEFAULT_BANDS, SECTION_BG, CANONICAL_BG)
  const isDark = (key) => bandFor(key) === 'dark'
  const fg = (key) => (isDark(key) ? C.marble : C.charcoal)
  const fgMuted = (key) => (isDark(key) ? C.mutedOnDark : C.muted)
  const prefersReducedMotion = useReducedMotion()
  const { settings } = useSiteSettings()
  const contacts = homeContacts(settings)
  const homeRef = useRef(null)
  const withFigures = Boolean(metrics && isSectionVisible('stats'))
  useEffect(() => {
    if (!loadingPage) return installHomeMotion(homeRef.current)
  }, [loadingPage, language, withFigures])
  const { marker, projects } = useHomeProjects(!loadingPage && isSectionVisible('projects'), settings)
  const showAll = location.hash === '#home-work'

  const [featured,  setFeatured]  = useState([])
  const [saleCount, setSaleCount] = useState(null)
  const [rentCount, setRentCount] = useState(null)
  const [loading,   setLoading]   = useState(true)
  const [reviews,   setReviews]   = useState([])
  const [partners, setPartners] = useState([])
  const [requested, setRequested] = useState(null)
  const [proofReady, setProofReady] = useState(false)
  const [selectedWork, setSelectedWork] = useState(null)
  const highlights = serviceHighlights(t)
  const selectedHighlight = highlights.some(item => item.url === selectedWork)
  const gallery = selectedHighlight ? highlights : projects
  const workIndex = selectedWork ? gallery.findIndex(item => item.url === selectedWork) : -1
  // Only display a separate studio note if the editors supplied one.
  const note = isSectionVisible('trust') && {
    label: cms('trustLabel', t.trust?.label),
    heading: revisedCopy(cms('trustHeading', ''), '', t.trust.heading),
    body: revisedCopy(cms('trustBody', ''), '', t.trust.body),
  }
  const hasNote = Boolean(note?.heading || note?.body)
  const references = partners.filter(partner => !isListingPlatform(partner))
  const platforms = partners.filter(isListingPlatform)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const read = (path, apply) => api.get(path, { signal, timeout: 10000 })
      .then(({ data }) => { if (!signal.aborted) apply(data) })
      .catch(() => {}) // Hide unavailable content independently.
    read('/properties?featured=true&limit=6', data => setFeatured(data.properties || []))
      .finally(() => { if (!signal.aborted) setLoading(false) })
    read('/properties/sale', data => setSaleCount(data.count ?? null))
    read('/properties/rent', data => setRentCount(data.count ?? null))
    const reviewRequest = read('/reviews', data => setReviews((data.reviews || []).filter(item => item?.visible !== false && item?.text)))
    const partnerRequest = read('/partners', data => setPartners((data.partners || []).filter(item => item?.visible !== false && item?.name)))
    Promise.all([reviewRequest, partnerRequest]).then(() => {
      if (!signal.aborted) setProofReady(true)
    })
    return () => controller.abort()
  }, [])

  const hasProof = (isSectionVisible('partners') && references.length > 0)
    || (isSectionVisible('testimonials') && reviews.length > 0)
  const showReferenceRequest = location.hash === '#references' && proofReady && !hasProof

  // A fragment keeps the examples open on Back and on direct links.
  // Wait for the pinned hero to be laid out before targeting the grid.
  useEffect(() => {
    if (!['#projects', '#home-work'].includes(location.hash)) return
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(location.hash.slice(1))
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({ block: 'start', behavior: 'instant' })
    })
    return () => cancelAnimationFrame(frame)
  }, [location.key, location.hash])

  // Wait until the two sections above services have settled. Also handle
  // repeated clicks on the same hash and routing here from another page.
  useEffect(() => {
    if (!['#references', '#renewal'].includes(location.hash) || loadingPage || !proofReady) return
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(location.hash.slice(1))
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({ block: 'start', behavior: prefersReducedMotion ? 'instant' : 'smooth' })
    })
    return () => cancelAnimationFrame(frame)
  }, [location.key, location.hash, loadingPage, proofReady, prefersReducedMotion])

  return (
    <>
      <style>{`@keyframes vk-pulse { 0%,100%{transform:scaleY(0);opacity:0} 50%{transform:scaleY(1);opacity:1} }`}</style>

      <div ref={homeRef} lang={language} className="vk-home w-full overflow-x-hidden" style={{ backgroundColor: C.marble }}>

        {/* ── HERO ── */}
        <PinnedHero onQuote={setRequested} t={t} cms={cms} language={language} showServices={isSectionVisible('services')} prefersReducedMotion={prefersReducedMotion} />

        {/* ── ABOUT / WHO WE ARE ── */}
        {(withFigures || isSectionVisible('about') || hasNote) && (
          <div id="studio" className="vk-studio" data-tone={bandFor('about')} data-figures={withFigures ? 'yes' : 'no'}
            style={{ backgroundColor: bg('about'), color: fg('about') }}>
            <div className="vk-wrap vk-studio-grid">
              {withFigures && (
                <section aria-label={t.accessibility?.statsSection} className="vk-metrics">
                  <dl className="vk-figures">
                    {[
                      [metrics.years, revisedCopy(cms('statsLabel4', t.stats.districts), ui.years, t.stats.districts)],
                      [metrics.projects, revisedCopy(cms('statsLabel1', t.stats.properties), t.architecturePage.stats.projects, t.stats.properties)],
                      [metrics.clients, revisedCopy(cms('statsLabel2', t.stats.years), copy.clients, t.stats.years)],
                      [metrics.satisfaction, revisedCopy(cms('statsLabel3', t.stats.clients), t.architecturePage.stats.satisfaction, t.stats.clients), true],
                    ].map(([value, label, percent], index) => {
                      const number = Number.parseInt(value, 10)
                      const formatted = percent
                        ? Intl.NumberFormat(language, { style: 'percent' }).format(number / 100)
                        : Intl.NumberFormat(language).format(number) + '+'
                      return (
                        <div key={`${language}-${index}-${number}`} style={{ backgroundColor: bg('stats'), color: fg('stats') }}>
                          <dt>{label}</dt>
                          <dd dir="ltr">
                            <span className="sr-only">{formatted}</span>
                            <span aria-hidden="true" data-count={number} data-percent={percent ? 'true' : 'false'}>{formatted}</span>
                          </dd>
                        </div>
                      )
                    })}
                  </dl>
                  {showSamples && <p className="vk-example">{copy.sample}</p>}
                </section>
              )}
              {isSectionVisible('trust') && !withFigures && (
                <div className="vk-studio-image" style={{ backgroundColor: bg('trust') }}>
                  <img src={cms('trustImage', '/images/why-villa.png')} alt={t.trust?.imageAlt} loading="lazy" />
                </div>
              )}
              {(isSectionVisible('about') || hasNote) && (
                <section className="vk-story" aria-label={t.accessibility?.aboutSection}>
                  {isSectionVisible('about') && <>
                    <p className="vk-kicker">{cms('aboutLabel', t.about.label)}</p>
                    <h2>{cms('aboutHeading', t.about.heading)}</h2>
                    <p className="vk-lede">{cms('aboutBody1', t.about.body1)}</p>
                    <p className="vk-lede">{cms('aboutBody2', t.about.body2)}</p>
                    <div className="vk-actions">
                      <Link className="vk-quote" to="/about">{cms('aboutCta', t.about.cta)} <span aria-hidden="true">↗</span></Link>
                      <Link className="vk-text-link" to="/team">{t.nav.team} <span aria-hidden="true">↗</span></Link>
                    </div>
                  </>}
                  {hasNote && (
                    <aside className="vk-studio-note">
                      {note.label && <p className="vk-kicker">{note.label}</p>}
                      {note.heading && <h3>{note.heading}</h3>}
                      {note.body && <p className="vk-lede">{note.body}</p>}
                    </aside>
                  )}
                </section>
              )}
            </div>
          </div>
        )}

        {(hasProof || showReferenceRequest) && (
          <div id="references" tabIndex={-1}>
            {/* ── PARTNERS ── */}
            {isSectionVisible('partners') && references.length > 0 && (
              <section id="partners" data-tone={bandFor('partners')} aria-label={t.accessibility?.partnersSection} style={{ backgroundColor: bg('partners'), color: fg('partners') }}>
                <div className="vk-wrap vk-logos">
                  <h2>{cms('partnersLabel', t.partners.label)}</h2>
                  <PartnersMarquee partners={references} edgeColor={bg('partners')} nameColor={fg('partners')} />
                </div>
              </section>
            )}

            {/* ── TESTIMONIALS ── */}
            {isSectionVisible('testimonials') && reviews.length > 0 && (
              <section id="reviews" data-tone={bandFor('testimonials')} aria-label={t.accessibility?.testimonialsSection} style={{ backgroundColor: bg('testimonials')}}>
                <div style={{ height: 1, background: 'linear-gradient(to right, transparent, rgba(var(--vk-gold-rgb), 0.53), transparent)' }} />
                <div className="vk-review-wrap mx-auto max-w-7xl px-6 py-20">
                  <motion.div initial="hidden" whileInView="show" viewport={vp} variants={stagger(0.09)} className="mb-14 text-center">
                    <motion.div variants={mv.fadeIn()}><SectionLabel dark={isDark('testimonials')}>{cms('testimonialsLabel', t.testimonials?.label || 'Client Stories')}</SectionLabel></motion.div>
                    <div className="overflow-hidden">
                      <motion.h2 variants={mv.clipReveal(0.05)} style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(1.9rem, 4vw, 2.8rem)', color: fg('testimonials') }}>
                        {cms('testimonialsHeading', t.testimonials?.heading || 'What Our Clients Say')}
                      </motion.h2>
                    </div>
                  </motion.div>

                  <div className={`mx-auto grid gap-6 ${
                    reviews.length === 1 ? 'max-w-2xl' : reviews.length === 2 ? 'max-w-4xl md:grid-cols-2' : 'md:grid-cols-3'
                  }`}>
                    {reviews.slice(0, 3).map((item, i) => (
                      <motion.article key={item._id || i} initial="hidden" whileInView="show" viewport={vp}
                        variants={reviews.length < 3 ? mv.slideUp() : i === 0 ? mv.slideLeft() : i === 2 ? mv.slideRight() : mv.slideUp()}
                        className="flex flex-col rounded-2xl p-8" style={{ backgroundColor: isDark('testimonials') ? '#292a26' : '#fff', border: `1px solid rgba(var(--vk-gold-rgb), 0.12)`, boxShadow: '0 2px 20px rgba(var(--vk-dark-rgb), 0.06)' }}>
                        <div className="flex gap-1 mb-5">
                          {Array.from({ length: Math.max(0, Math.min(5, Number(item.rating) || 0)) }).map((_, j) => (
                            <svg key={j} className="h-3.5 w-3.5" style={{ color: C.gold }} fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                        </div>

                        <blockquote className="flex-1 leading-relaxed" style={{ color: fg('testimonials'), overflowWrap: 'anywhere' }}>{item.text}</blockquote>
                        <div className="mt-7 flex items-center gap-4 pt-5" style={{ borderTop: `1px solid rgba(var(--vk-gold-rgb), 0.12)` }}>
                          {item.avatar
                            ? <img src={item.avatar} alt={item.name} className="h-11 w-11 rounded-full object-cover shrink-0" loading="lazy" />
                            : <div className="h-11 w-11 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0" style={{ backgroundColor: C.green }}>{item.name?.[0]?.toUpperCase()}</div>
                          }
                          <div>
                            <p style={{ fontFamily: 'Cinzel, serif', fontSize: '0.8rem', color: fg('testimonials') }}>{item.name}</p>
                            <p className="text-xs mt-0.5" style={{ color: fgMuted('testimonials') }}>{item.role || item.title}</p>
                          </div>
                        </div>
                      </motion.article>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {showReferenceRequest && (
              <section className="vk-request-samples">
                <div className="vk-wrap">
                  <h2>{ui.references}</h2>
                  <p className="vk-lede">{ui.referenceRequest}</p>
                  <Link className="vk-text-link" to="/contact">{t.nav.contact} ↗</Link>
                </div>
              </section>
            )}
          </div>
        )}

        {/* ── SERVICES ── */}
        {isSectionVisible('services') && (
          <section id="services" data-tone={bandFor('services')} aria-label={t.nav?.services} style={{ backgroundColor: bg('services'), color: fg('services') }}>
            <div className="vk-wrap vk-services">
              <div>
                <p className="vk-kicker">{cms('servicesLabel', t.services.label)}</p>
                <h2>{cms('servicesHeading', t.services.heading)}</h2>
                <p className="vk-lede">{cms('servicesSubheading', t.services.subheading)}</p>
              </div>
              <div className="vk-rows">
                {SVC_KEYS.map(key => (
                  <div className="vk-service-line" key={key}>
                    <Link to={SVC_HREFS[key]} className="vk-service-row">
                      <span aria-hidden="true">{SVC_ICONS[key]}</span>
                      <div>
                        <h3>{t.services.items[key].label} <span aria-hidden="true">↗</span></h3>
                        <p>{t.services.items[key].desc}</p>
                        {key === 'realestate' && <small>{cms('heroCtaSecondary', t.hero.ctaSecondary)}</small>}
                      </div>
                    </Link>
                    <button type="button" className="vk-btn-quick" aria-haspopup="dialog"
                      aria-label={`${ui.quote} · ${t.services.items[key].label}`}
                      onClick={() => setRequested(serviceInterest(key))}>
                      {ui.quote}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── URBAN RENEWAL ── */}
        <section id="renewal" tabIndex={-1} className="vk-renewal" aria-labelledby="renewal-heading">
          <div className="vk-wrap">
            <div>
              <p className="vk-kicker">Beylikdüzü · Büyükçekmece</p>
              <h2 id="renewal-heading">{t.homeExtras.renewalHeading}</h2>
              <p className="vk-lede">{t.homeExtras.renewalBody}</p>
              <button type="button" className="vk-quote" aria-haspopup="dialog" onClick={() => setRequested('renewal')}>
                {t.homeExtras.renewalCta} <span aria-hidden="true">↗</span>
              </button>
            </div>
            <BuildingStudy />
          </div>
        </section>

        {/* ── FEATURED PROJECTS ── */}
        <div ref={marker} aria-hidden="true" />
        {isSectionVisible('projects') && (
          <section id="projects" tabIndex={-1} aria-labelledby="vk-highlights-heading" style={{ backgroundColor: bg('projects'), color: fg('projects') }}>
            <div className="vk-wrap">
              <div className="vk-focus-head">
                <p className="vk-kicker">{t.highlights.label}</p>
                <h2 id="vk-highlights-heading">{t.highlights.heading}</h2>
              </div>
              <div className="vk-picks">
                {highlights.map(item => (
                  <button type="button" className="vk-pick" key={item.intent} aria-haspopup="dialog"
                    onClick={() => setSelectedWork(item.url)}>
                    <span aria-hidden="true" className="vk-cover-frame" data-tile={item.tile}>
                      <img src="/images/serviceCovers.webp" alt="" decoding="async" loading="lazy" />
                    </span>
                    <span className="vk-pick-name">{item.title}</span>
                    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M5 19 19 5M6 5h13v13" />
                    </svg>
                  </button>
                ))}
              </div>
              <button type="button" className="vk-more" aria-expanded={showAll} aria-controls="home-work"
                onClick={() => navigate({ search: location.search, hash: showAll ? '#projects' : '#home-work' }, { replace: true })}>
                {showAll ? examples.less : cms('projectsViewAll', examples.more)}
                <span aria-hidden="true">{showAll ? '−' : '+'}</span>
              </button>
              <div id="home-work" role="region" aria-labelledby="vk-cases-title" tabIndex={-1} hidden={!showAll}>
                <div className="vk-case-heading">
                  <h2 id="vk-cases-title">{cms('projectsHeading', t.projects?.heading || examples.label)}</h2>
                  <p>{examples.intro}</p>
                </div>
                <div className="vk-cases">
                  {examples.items.map((item, tile) => (
                    <Link key={item.id} className="vk-case" to={'/#calisma/' + item.id}>
                      <span className="vk-cover-frame" data-tile={tile} aria-hidden="true">
                        <img src="/images/projectCovers.webp" alt="" loading="lazy" decoding="async" />
                      </span>
                      <div>
                        <p>{t.services.items[item.service].label}</p>
                        <h3>{item.title}</h3>
                        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" strokeWidth="1.55" stroke="currentColor" fill="none">
                          <path d="M5 19 19 5M6 5h13v13" />
                        </svg>
                      </div>
                    </Link>
                  ))}
                </div>
                {projects.length > 0 && <details className="vk-published">
                  <summary>{cms('projectsLabel', t.projects.label)} ({projects.length})</summary>
                  <p>{cms('projectsSubtitle', t.projects.subtitle)}</p>
                  <div className="vk-work" data-layout={projects.length < 3 ? 'short' : 'all'}>
                    {projects.map(item => {
                      const label = t.services.items[item.service].label
                      const { title, video } = projectInfo(item, language, label)
                      return (
                        <button type="button" key={item.url} className="vk-project" aria-haspopup="dialog"
                          title={t.services?.explore} onClick={() => setSelectedWork(item.url)}>
                          <span className="vk-photo">
                            {video
                              ? <video src={item.url} preload="none" muted playsInline aria-hidden="true" />
                              : <img src={item.url} alt="" loading="lazy" decoding="async" />}
                          </span>
                          <span className="vk-card-text">
                            <span className="vk-tag">{label}{video && ' · ' + t.common.video}</span>
                            <span className="vk-project-title">{title === label ? t.services.explore : title}</span>
                          </span>
                          <span className="vk-open-icon" aria-hidden="true">↗</span>
                        </button>
                      )
                    })}
                  </div>
                </details>}
              </div>
              {workIndex >= 0 && <ProjectViewer projects={gallery} index={workIndex} routes={SVC_HREFS}
                onSelect={setSelectedWork} onClose={() => setSelectedWork(null)}
                onQuote={key => { setSelectedWork(null); setRequested(key) }} />}
            </div>
          </section>
        )}

        {/* ── PROCESS ── */}
        {isSectionVisible('process') && (
          <section id="process" className="vk-journey" data-tone={bandFor('process')} aria-label={t.process?.label} style={{ backgroundColor: bg('process'), color: fg('process') }}>
            <div className="vk-wrap">
              <div className="vk-journey-head">
                <p className="vk-kicker">{cms('processLabel', t.process.label)}</p>
                <h2>{cms('processHeading', t.process.heading)}</h2>
              </div>
              <ol className="vk-steps">
                {t.process.steps.map(step => (
                  <li key={step.num}>
                    <span className="vk-step-no" aria-hidden="true">{step.num}</span>
                    <h3>{step.title}</h3>
                    <p>{step.desc}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {/* ── FOR SALE / RENT ── */}
        {isSectionVisible('browse') && (
          <section id="listings" data-tone={bandFor('browse')} aria-label={t.accessibility?.browseSection} style={{ backgroundColor: bg('browse'), color: fg('browse') }}>
            <div className="vk-wrap">
              <p className="vk-kicker">{cms('browseLabel', t.browse.label)}</p>
              <h2>{cms('browseHeading', t.browse.heading)}</h2>
              <div className="vk-listings">
                <Link to="/buy">
                  <div className="vk-listing-photo" data-listing="sale" aria-hidden="true">
                    <img src="/images/listingCovers.webp" alt="" loading="lazy" decoding="async" />
                  </div>
                  <div>
                    <h3>{cms('browseSaleTitle', t.browse.sale.title)}</h3>
                    <p>{cms('browseSaleDesc', t.browse.sale.desc)}</p>
                    <span>{cms('browseSaleBtn', t.browse.sale.btn)} ↗</span>
                    {saleCount != null && <small>{saleCount} {cms('browseListings', t.browse.listings)}</small>}
                  </div>
                </Link>
                <Link to="/rent">
                  <div className="vk-listing-photo" data-listing="rent" aria-hidden="true">
                    <img src="/images/listingCovers.webp" alt="" loading="lazy" decoding="async" />
                  </div>
                  <div>
                    <h3>{cms('browseRentTitle', t.browse.rent.title)}</h3>
                    <p>{cms('browseRentDesc', t.browse.rent.desc)}</p>
                    <span>{cms('browseRentBtn', t.browse.rent.btn)} ↗</span>
                    {rentCount != null && <small>{rentCount} {cms('browseListings', t.browse.listings)}</small>}
                  </div>
                </Link>
              </div>
              <div className="vk-property-actions">
                {['selling', 'buying'].map(intent => (
                  <div className="vk-property-action" key={intent}>
                    <svg aria-hidden="true" viewBox="0 0 32 32" width="34" height="34" stroke="currentColor" strokeWidth="1.5"
                      strokeLinecap="round" strokeLinejoin="round" fill="none">
                      {intent === 'selling'
                        ? <path d="M3 15 16 4l13 11M6 13v14h20V13M13 27V17h6v10" />
                        : <><circle cx="13" cy="13" r="9" /><path d="m20 20 8 8M9 14l4-4 4 4m-7-1v4h6v-4" /></>}
                    </svg>
                    <div>
                      <h3>{t.highlights[intent].title}</h3>
                      <p>{t.highlights[intent].desc}</p>
                      <button type="button" aria-haspopup="dialog" data-quote={intent} onClick={() => setRequested(intent)}>
                        {t.highlights[intent].btn}
                        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7">
                          <path d="M5 19 19 5M6 5h13v13" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              {isSectionVisible('partners') && platforms.length > 0 && (
                <div className="vk-platforms">
                  <span>{t.homeExtras.platforms}</span>
                  {platforms.map(p => p.link
                    ? <a key={p._id} href={p.link} target="_blank" rel="noopener noreferrer">{p.name} ↗</a>
                    : <strong key={p._id}>{p.name}</strong>)}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ── FEATURED PROPERTIES — marble bg carousel ── */}
        {isSectionVisible('featured') && !loading && featured.length > 0 && (
        <FeaturedCarousel
          loading={loading}
          featured={featured}
          t={t}
          cms={cms}
          bgColor={bg('featured')}
          dark={isDark('featured')}
          navigate={navigate}
          C={C}
          mv={mv}
          vp={vp}
          SectionLabel={SectionLabel}
        />
        )}

        {/* ── CTA ── */}
        {isSectionVisible('cta') && (
          <section id="quote" aria-label={t.accessibility?.ctaSection} className="vk-final" style={{ backgroundColor: bg('cta'), color: fg('cta') }}>
            <div className="vk-wrap">
              <p className="vk-kicker">{t.cta.label}</p>
              <h2>{cms('ctaHeading', t.cta.heading)}</h2>
              <p className="vk-lede">{cms('ctaBody', t.cta.body)}</p>
              <div className="vk-actions">
                <button type="button" className="vk-quote" aria-haspopup="dialog" onClick={() => setRequested('general')}>
                  {revisedCopy(cms('ctaBrowse', t.cta.browse), t.constructionPage.ctaPrimary, t.cta.browse, 'Explore Services')} ↗
                </button>
                <Link className="vk-text-link" to="/contact">{cms('ctaContact', t.cta.contact)} ↗</Link>
              </div>
              <div className="vk-contacts">
                {contacts.tel && <a dir="ltr" href={contacts.tel}>{contacts.phone}</a>}
                {contacts.wa && <a href={contacts.wa} target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>}
                {contacts.map && <a href={contacts.map} target="_blank" rel="noopener noreferrer">{t.contactPage.viewOnMaps} ↗</a>}
              </div>
            </div>
          </section>
        )}

      </div>
      {requested && <HomeQuote requested={requested} onClose={() => setRequested(null)} />}
    </>
  )
}
