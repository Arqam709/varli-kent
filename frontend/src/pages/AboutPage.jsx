import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import './companyPages.css'
import { profileField } from '../lib/memberLinks.js'
import { companyValues } from '../lib/companyProfiles.js'
import { publicAboutContent, statementFields, companyStats } from '../lib/aboutContent.js'
import api from '../lib/api'
import { useLanguage } from '../contexts/LanguageContext'
import { localizedText } from '../lib/localizedText'
import useSeo from '../lib/useSeo'
import { C } from '../contexts/ThemeContext'

// The seed rows only identify placeholders. They are filtered before display.
const DEFAULT_STAT_VALUES = ['10+', '500+', '120+', '50+']
const DEFAULT_TEAM_NAMES = ['Selin Kaya', 'Mert Demir', 'Lina Öztürk']

const defaultsFor = (copy) => ({
  heroLabel: copy.heroLabel,
  heroHeading: copy.heroHeading,
  heroSubtext: copy.heroSubtext,
  missionLabel: copy.missionLabel,
  missionHeading: copy.missionHeading,
  missionParagraph1: copy.missionParagraph1,
  missionParagraph2: copy.missionParagraph2,
  missionImage: '',
  teamLabel: copy.teamLabel,
  teamHeading: copy.teamHeading,
  stats: DEFAULT_STAT_VALUES.map((value, i) => ({ value, label: copy.stats[i] })),
  team: DEFAULT_TEAM_NAMES.map((name, i) => ({ name, role: copy.teamRoles[i], avatar: '' })),
})

const isVideo = (url) => typeof url === 'string' && (url.includes('/video/') || /\.(mp4|mov|webm|avi)(?:[?#]|$)/i.test(url))

const GoldDivider = () => (
  <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, var(--vk-gold) 25%, var(--vk-gold) 75%, transparent)', opacity: 0.5 }} />
)

const DarkGlow = () => (
  <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse 90% 55% at 50% 0%, rgba(var(--vk-green-rgb), 0.22) 0%, transparent 65%)' }} />
)

const AboutPage = () => {
  const { t, language } = useLanguage()
  useSeo({
    title: t.seo.about,
    description: t.seoDescriptions.about,
    language,
    path: '/about',
  })
  const copy = companyValues(language)
  const defaults = useMemo(() => defaultsFor(t.aboutPage), [t])
  const [about, setAbout] = useState(null)

  useEffect(() => {
    api.get('/about').then(res => {
      if (res.data?.about) setAbout(res.data.about)
    }).catch(() => {})
  }, [])

  const data = { ...defaults, ...about }
  const content = publicAboutContent(data, defaults)
  const values = { ...copy, ...Object.fromEntries(
    statementFields(data.contentBlocks, language).map(field => [field.key, field.text]),
  ) }
  const loc = (value, fallback = '') => localizedText(value, language, fallback)
  const { team: sortedTeam, contentBlocks: sortedBlocks } = content
  const sortedStats = companyStats(about, language, t.aboutPage.stats)

  return (
    <div className="vk-company" style={{ minHeight: '100vh', backgroundColor: C.charcoal }}>

      {/* ── 1. Hero — DARK + green glow ───────────────────────────────────── */}
      <section className="vk-company-intro relative overflow-hidden" style={{ backgroundColor: C.charcoal }}>
        <DarkGlow />
        <div className="relative z-10 container mx-auto px-6 text-center">
          <p className="vk-company-label" style={{ color: C.gold }}>
            {loc(content.heroLabel, defaults.heroLabel)}
          </p>
          <h1 style={{ color: C.marble }}>
            {loc(content.heroHeading, defaults.heroHeading)}
          </h1>
          <p className="vk-company-lede">
            {loc(content.heroSubtext, defaults.heroSubtext)}
          </p>
        </div>
      </section>

      {sortedStats.length > 0 && (
        <>
          <GoldDivider />

          {/* ── 2. Stats — WHITE ──────────────────────────────────────────────── */}
          <section className="py-7 md:py-12" style={{ backgroundColor: C.softWhite }}>
            <div className="container mx-auto px-6">
              <div className="grid gap-px" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 8rem), 1fr))', background: 'rgba(var(--vk-dark-rgb), 0.06)' }}>
                {sortedStats.map((s, i) => (
                  <div key={i} className="px-3 py-5 md:py-8 text-center [overflow-wrap:anywhere]" style={{ backgroundColor: C.softWhite }}>
                    <p style={{ fontFamily: 'Cinzel, serif', color: C.accent, fontSize: 'clamp(1.85rem, 5vw, 2.5rem)', lineHeight: 1 }} className="font-bold">
                      {s.text}
                    </p>
                    <p className="mt-3 text-sm tracking-wider uppercase" style={{ color: 'rgba(var(--vk-dark-rgb), 0.7)' }}>
                      {loc(s.label)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      <GoldDivider />

      <section className="vk-company-values">
        <div className="vk-company-wrap">
          {[[values.vision, values.horizon], [values.mission, values.purpose]].map(([title, text], index) => (
            <article key={title}>
              <span aria-hidden="true">0{index + 1}</span>
              <div><h2>{title}</h2><p>{text}</p></div>
            </article>
          ))}
        </div>
      </section>

      {/* ── 3. Mission — DARK ────────────────────────────────────────────── */}
      <section className="vk-about-mission" style={{ backgroundColor: C.charcoal }}>
        <div className="vk-company-wrap">
          <div className="vk-company-split">
            <div>
              <p className="vk-company-label" style={{ color: C.gold }}>
                {loc(content.missionLabel, defaults.missionLabel)}
              </p>
              <h2 style={{ color: C.marble }}>
                {loc(content.missionHeading, defaults.missionHeading)}
              </h2>
              <p className="mt-6 text-lg leading-8" style={{ color: 'rgba(var(--vk-light-rgb, 246,243,237), 0.8)' }}>
                {loc(content.missionParagraph1, defaults.missionParagraph1)}
              </p>
              <p className="mt-4 leading-7" style={{ color: 'rgba(var(--vk-light-rgb, 246,243,237), 0.74)' }}>
                {loc(content.missionParagraph2, defaults.missionParagraph2)}
              </p>
              <p className="vk-company-priorities">{values.priorities}</p>
              <div className="vk-company-actions">
                <Link to="/contact" className="vk-company-primary">
                  {t.nav.contact}
                </Link>
                <Link to="/team" className="vk-company-link">
                  {t.nav.team} <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
            <div className="vk-company-visual">
              {isVideo(content.missionImage) ? (
                <video src={content.missionImage} autoPlay muted loop playsInline className="h-full w-full object-cover" style={{ aspectRatio: '4/3' }} />
              ) : (
                <img
                  src={content.missionImage || '/images/interiorHero.webp'}
                  alt={content.missionImage ? loc(content.missionHeading, defaults.missionHeading) : ''} loading="lazy"
                  className="h-full w-full object-cover"
                  style={{ aspectRatio: '4/3' }}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Dynamic content blocks — alternating starting WHITE ───────────── */}
      {sortedBlocks.map((block, i) => {
        const isDark = i % 2 === 0
        const hasImage = block.imagePosition !== 'none' && block.image
        const imgLeft = block.imagePosition === 'left'

        const headingColor = isDark ? C.marble : C.charcoal
        const bodyColor0 = isDark ? 'rgba(var(--vk-light-rgb, 246,243,237), 0.8)' : 'rgba(var(--vk-dark-rgb), 0.65)'
        const bodyColorN = isDark ? 'rgba(var(--vk-light-rgb, 246,243,237), 0.74)' : 'rgba(var(--vk-dark-rgb), 0.72)'
        const imgBorder = isDark ? '1px solid rgba(var(--vk-light-rgb, 246,243,237), 0.08)' : '1px solid rgba(var(--vk-dark-rgb), 0.08)'

        return (
          <div key={i}>
            <GoldDivider />
            <section
              className={isDark ? 'relative overflow-hidden py-12 md:py-20' : 'py-12 md:py-20'}
              style={{ backgroundColor: isDark ? C.charcoal : C.softWhite }}
            >
              {isDark && <DarkGlow />}
              <div className="relative z-10 container mx-auto px-6">
                {hasImage ? (
                  <div className="grid gap-8 lg:gap-16 lg:grid-cols-2 items-center">
                    {imgLeft && (
                      <div className="overflow-hidden rounded-2xl shadow-2xl" style={{ border: imgBorder }}>
                        {isVideo(block.image)
                          ? <video src={block.image} autoPlay muted loop playsInline className="h-full w-full object-cover" style={{ aspectRatio: '4/3' }} />
                          : <img src={block.image} alt={loc(block.heading)} loading="lazy" className="h-full w-full object-cover" style={{ aspectRatio: '4/3' }} />}
                      </div>
                    )}
                    <div>
                      {loc(block.heading) && (
                        <h2 style={{ fontFamily: 'Cinzel, serif', color: headingColor }} className="text-3xl font-semibold mb-6 leading-snug">
                          {loc(block.heading)}
                        </h2>
                      )}
                      <div className="space-y-4">
                        {(block.paragraphs || []).map((p) => loc(p)).filter(Boolean).map((p, pi) => (
                          <p key={pi} className="leading-7" style={{ color: pi === 0 ? bodyColor0 : bodyColorN }}>{p}</p>
                        ))}
                      </div>
                    </div>
                    {!imgLeft && (
                      <div className="overflow-hidden rounded-2xl shadow-2xl" style={{ border: imgBorder }}>
                        {isVideo(block.image)
                          ? <video src={block.image} autoPlay muted loop playsInline className="h-full w-full object-cover" style={{ aspectRatio: '4/3' }} />
                          : <img src={block.image} alt={loc(block.heading)} loading="lazy" className="h-full w-full object-cover" style={{ aspectRatio: '4/3' }} />}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="max-w-3xl mx-auto text-center">
                    {loc(block.heading) && (
                      <h2 style={{ fontFamily: 'Cinzel, serif', color: headingColor }} className="text-3xl font-semibold mb-6">
                        {loc(block.heading)}
                      </h2>
                    )}
                    <div className="space-y-4">
                      {(block.paragraphs || []).map((p) => loc(p)).filter(Boolean).map((p, pi) => (
                        <p key={pi} className="leading-7 text-lg" style={{ color: bodyColor0 }}>{p}</p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>
        )
      })}

      {/* ── Team — WHITE (light cards, dark text) ─────────────────────────── */}
      {sortedTeam.length > 0 && (
        <section className="py-12 md:py-24" style={{ backgroundColor: C.softWhite }}>
          <div className="container mx-auto px-6">
            <div className="mb-14 text-center">
              <p className="text-xs uppercase tracking-[0.4em] font-medium mb-4" style={{ color: C.accent }}>
                {loc(content.teamLabel, defaults.teamLabel)}
              </p>
              <h2 style={{ fontFamily: 'Cinzel, serif', color: C.charcoal }} className="text-4xl font-semibold">
                {loc(content.teamHeading, defaults.teamHeading)}
              </h2>
            </div>
            <div className={`grid gap-8 ${sortedTeam.length === 1 ? 'max-w-sm mx-auto' : sortedTeam.length === 2 ? 'md:grid-cols-2 max-w-2xl mx-auto' : 'md:grid-cols-3'}`}>
              {sortedTeam.map((m, i) => (
                <div key={i} className="rounded-2xl p-8 text-center transition-all" style={{ backgroundColor: '#fff', border: '1px solid rgba(var(--vk-dark-rgb), 0.08)', boxShadow: '0 2px 16px rgba(0,0,0,0.06)' }}>
                  <div className="mx-auto mb-4 h-24 w-24 overflow-hidden rounded-full" style={{ border: '2px solid rgba(var(--vk-green-rgb), 0.35)' }}>
                    {m.avatar ? (
                      <img src={m.avatar} alt="" loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <span aria-hidden="true" className="grid h-full place-items-center text-3xl" style={{ color: C.marble, background: C.charcoal, fontFamily: 'Cinzel, serif' }}>
                        {m.name.trim()[0]}
                      </span>
                    )}
                  </div>
                  <h3 style={{ fontFamily: 'Cinzel, serif', color: C.charcoal }} className="text-lg font-semibold">
                    {m.name}
                  </h3>
                  <p className="mt-1 text-sm font-medium" style={{ color: C.accent }}>{profileField(m, 'role', language, loc(m.role))}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

    </div>
  )
}

export default AboutPage
