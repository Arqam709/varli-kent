import { useState, useEffect, useRef } from 'react'
// eslint-disable-next-line no-unused-vars -- motion is used in JSX member expressions.
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { useLanguage } from '../contexts/LanguageContext'
import { localizedText } from '../lib/localizedText.js'
import usePageContent from '../lib/usePageContent'
import useTeamMembers from '../lib/useTeamMembers.js'
import { teamWorkLabels, teamImageCount } from '../locales/teamWork.js'
import { C } from '../contexts/ThemeContext'
import useSeo from '../lib/useSeo'
import TeamWorkPortfolio, { TeamWorkImageDialog } from '../components/TeamWorkPortfolio'
import { studioPortfolioText } from '../lib/studioPortfolio.js'
import { safeWorkUrl, teamWorkView } from '../lib/teamWork'
import { memberInitials, companyValues } from '../lib/companyProfiles.js'
import { linkedWorkId, selectedProjects, profileField } from '../lib/memberLinks.js'
import { useProfileProjects } from './useProfileProjects'
import { WorkDialog } from '../components/WorkGallery.jsx'
import './companyPages.css'
import './teamCards.css'

const GoldDivider = () => (
  <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, var(--vk-gold) 25%, var(--vk-gold) 75%, transparent)', opacity: 0.5 }} />
)

const fadeUp = {
  hidden: { opacity: 0, y: 36 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.65, delay: i * 0.09, ease: [0.22, 1, 0.36, 1] } }),
}

function Portrait({ member, original, image }) {
  const [failed, setFailed] = useState(false)
  return (
    <div className="vk-person-image">
      <span aria-hidden="true" dir="ltr">{memberInitials(member.name)}</span>
      {image && !failed && (
        <img key={image} src={image} loading="lazy" alt=""
          onError={e => {
            if (original && e.currentTarget.getAttribute('src') !== original) e.currentTarget.src = original
            else setFailed(true)
          }} />
      )}
    </div>
  )
}

// The card and the dialog must agree on what is actually published. A
// portrait already on the card, or a link to a hidden project, adds no detail.
function profileDetails(member, language, published, bio, role) {
  const loc = (value) => localizedText(value, language)
  const longBio = studioPortfolioText(member.longBio, language, loc(member.longBio))
  const allImages = Array.isArray(member.workImages) ? member.workImages : []
  const workImages = allImages.filter(url => !linkedWorkId(url) && safeWorkUrl(url))
  const linked = selectedProjects(allImages, published)
  const { sections, files } = teamWorkView(member, language)
  const hasWork = workImages.length > 0 || sections.length > 0 || files.length > 0
  const hasAbout = Boolean(longBio || bio || linked.length)
  const hasPortrait = safeWorkUrl(member.secondaryPhoto) && member.secondaryPhoto !== member.photo
  const imageCount = sections.reduce((total, section) => total + section.items.length, workImages.length)
  return {
    role, bio, longBio, workImages, linked, sections, files, hasWork, hasAbout,
    interactive: hasAbout || hasWork || Boolean(hasPortrait),
    imageLabel: imageCount ? teamImageCount(language, imageCount) : '',
  }
}

function MemberModal({ member, profile, onClose, t, language }) {
  const [tab, setTab] = useState('about')
  const [workIndex, setWorkIndex] = useState(null)
  const [activeItem, setActiveItem] = useState(null)
  const closeButton = useRef(null)
  const reduceMotion = useReducedMotion()
  const { role, bio, longBio, workImages, linked, sections, files, hasWork, hasAbout } = profile

  // The secondary photo is the profile portrait when one exists, otherwise
  // the card photo. Never a placeholder URL — a member with neither gets the
  // same monogram the card uses.
  const originalImage = member.secondaryPhoto || member.photo
  const image = member.secondaryPhoto ? (member.secondaryPhotoCropUrl || member.secondaryPhoto) : (member.photoCropUrl || member.photo)

  useEffect(() => {
    const opener = document.activeElement
    closeButton.current?.focus({ preventScroll: true })
    // Locking the page behind the modal, and restoring exactly what was
    // there before rather than assuming ''.
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
      opener?.focus({ preventScroll: true })
    }
  }, [])

  function handleProfileKey(e) {
    // The portfolio viewer takes care of its own Escape and Tab keys.
    if (activeItem || workIndex !== null || e.defaultPrevented) return
    if (e.key === 'Escape') return onClose()
    if (e.key !== 'Tab') return
    const controls = Array.from(e.currentTarget.querySelectorAll('button:enabled, a[href], [tabindex="0"]'))
      .filter(el => el.getClientRects().length)
    const first = controls[0]
    const last = controls[controls.length - 1]
    if (document.activeElement === (e.shiftKey ? first : last)) {
      e.preventDefault()
      const next = e.shiftKey ? last : first
      next?.focus()
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="vk-person-modal fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-8"
      style={{ background: 'rgba(10,10,9,0.88)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      onKeyDown={handleProfileKey}
      role="dialog"
      aria-modal="true"
      aria-label={member.name}
    >
      <button
        ref={closeButton}
        type="button"
        onClick={onClose}
        className="absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full border transition cursor-pointer"
        style={{ borderColor: 'rgba(246,243,237,0.35)', color: C.marble, backgroundColor: 'rgba(20,20,18,.85)' }}
        aria-label={t.teamPage?.closeProfile || 'Close profile'}
      >
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }}
        transition={{ duration: reduceMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
        inert={activeItem ? true : undefined}
        className="vk-team-panel flex w-full max-w-5xl flex-col rounded-2xl lg:flex-row"
        style={{ background: C.darkGrey }}
        // Clicking the panel itself must not fall through to the backdrop.
        onClick={(e) => e.stopPropagation()}
      >
        <div className="vk-team-portrait shrink-0 lg:w-2/5" style={{ backgroundColor: C.charcoal }}>
          <Portrait member={member} original={originalImage} image={image} />
        </div>

        <div className="min-h-0 min-w-0 flex-none p-5 sm:p-9 lg:flex-1 lg:overflow-y-auto [overflow-wrap:anywhere]">
          <div>
            <h3 style={{ fontFamily: 'Cinzel, serif', color: C.marble }} className="text-2xl font-semibold">{member.name}</h3>
            {role && (
              <p className="mt-1 text-sm font-semibold tracking-wide" style={{ color: C.gold }}>{role}</p>
            )}
          </div>

          {hasWork && (
            hasAbout ? (
            <div className="vk-team-tabs mt-6 flex max-w-full flex-wrap gap-2 rounded-2xl p-1" style={{ background: 'rgba(255,255,255,0.05)', width: 'fit-content' }}>
              <button
                type="button"
                onClick={() => setTab('about')}
                aria-pressed={tab === 'about'}
                className="rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wide transition cursor-pointer"
                style={{ background: tab === 'about' ? C.gold : 'transparent', color: tab === 'about' ? C.goldText : 'rgba(246,243,237,0.6)' }}
              >
                {t.teamPage?.aboutTab || 'About'}
              </button>
              <button
                type="button"
                onClick={() => setTab('work')}
                aria-pressed={tab === 'work'}
                className="rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wide transition cursor-pointer"
                style={{ background: tab === 'work' ? C.gold : 'transparent', color: tab === 'work' ? C.goldText : 'rgba(246,243,237,0.6)' }}
              >
                {t.teamPage?.workTab || 'Their Work'}
              </button>
            </div>
            ) : <h4 className="vk-person-work-label">{t.teamPage.workTab}</h4>
          )}

          {(hasWork || hasAbout) && <div className="mt-6">
            {hasAbout && (tab === 'about' || !hasWork) ? (
              <>
                {(longBio || bio) && (
                  <p className="whitespace-pre-line text-sm leading-relaxed" style={{ color: 'rgba(246,243,237,0.8)' }}>
                    {longBio || bio}
                  </p>
                )}
                {linked.length > 0 && (
                  <>
                    <h4 className="vk-person-work-label">{companyValues(language).selected}</h4>
                    <div className="vk-person-projects">
                      {linked.map((project, i) => (
                        <button key={project._id} type="button" aria-haspopup="dialog" onClick={() => setWorkIndex(i)}>
                          <span className="vk-person-cover">
                            <img src={project.slides.find(slide => !slide.video)?.url} alt="" loading="lazy" />
                          </span>
                          <span>{project.title}</span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : (
              <TeamWorkPortfolio sections={sections} files={files} onOpen={setActiveItem}>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {workImages.map((url, i) => (
                  <button type="button" key={url || i} onClick={() => setActiveItem({ url, title: member.name })} className="overflow-hidden rounded-lg" style={{ aspectRatio: '1', backgroundColor: C.charcoal }}>
                    <img
                      src={url}
                      alt={`${member.name} — ${i + 1}`}
                      loading="lazy"
                      className="h-full w-full object-cover"
                      // One unreachable image hides itself instead of leaving
                      // a broken frame in the grid.
                      onError={(e) => { e.currentTarget.style.display = 'none' }}
                    />
                  </button>
                ))}
              </div>
              </TeamWorkPortfolio>
            )}
          </div>}
        </div>
      </motion.div>
      {workIndex !== null && linked[workIndex] && (
        <WorkDialog list={linked} index={workIndex} onClose={() => setWorkIndex(null)} />
      )}
      {activeItem && <TeamWorkImageDialog item={activeItem} onClose={() => setActiveItem(null)} />}
    </motion.div>
  )
}
export default function TeamPage() {
  const { t, language } = useLanguage()
  const reduceMotion = useReducedMotion()
  const initial = reduceMotion ? false : 'hidden'
  useSeo({
    title: t.seo.team,
    description: t.seoDescriptions.team,
    language,
    path: '/team',
  })

  // Team has no toggleable sections — its members are records owned by
  // /admin/team, not CMS content. Only the static page copy is overridable.
  const { get: cms } = usePageContent('team')

  /*
   * Wave 12A2 — role and bio are stored per language and read here.
   *
   * A pure lookup: switching language selects a different stored string and
   * makes no network request. Legacy rows still hold plain strings and
   * resolve unchanged, which is why no migration is required.
   */
  const loc = (value) => localizedText(value, language)
  const { members, loading, failed, retry } = useTeamMembers()
  const labels = teamWorkLabels(language)
  const [selected, setSelected] = useState(null)
  // Resolve shared showroom links once, only for teams that use them.
  const published = useProfileProjects(members.some(m => Array.isArray(m.workImages) && m.workImages.some(linkedWorkId)))
  const profiles = new Map(members.map(m => [m, profileDetails(
    m, language, published,
    profileField(m, 'bio', language, loc(m.bio)),
    profileField(m, 'role', language, loc(m.role)),
  )]))

  // Resolved from the live list, so a member that disappears from a refetch
  // closes the modal instead of leaving stale data on screen.
  const selectedMember = selected ? members.find((m) => m._id === selected._id) || null : null
  const selectedProfile = profiles.get(selectedMember)

  return (
    <div className="vk-company" style={{ minHeight: '100vh', backgroundColor: C.charcoal }}>

      {/* ── Hero — DARK ── */}
      <section className="vk-company-intro relative overflow-hidden" style={{ backgroundColor: C.charcoal }}>
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(var(--vk-green-rgb), 0.22) 0%, transparent 65%)' }} />
        <div className="relative z-10 mx-auto max-w-5xl px-6 text-center">
          <motion.p
            variants={fadeUp} initial={initial} animate="visible" custom={0}
            style={{ color: C.gold }}
            className="vk-company-label"
          >
            {cms('heroLabel', t.teamPage?.label || 'The People Behind VarliKent')}
          </motion.p>

          <motion.h1
            variants={fadeUp} initial={initial} animate="visible" custom={1}
            style={{ color: C.marble }}
          >
            {cms('heroHeading', t.teamPage?.heading || 'Our Team')}
          </motion.h1>

          <motion.p
            variants={fadeUp} initial={initial} animate="visible" custom={2}
            className="vk-company-lede"
          >
            {cms('heroSubtitle', t.teamPage?.subtitle || 'Architects, designers, engineers and advisors united by a passion for exceptional spaces.')}
          </motion.p>
        </div>
      </section>

      <GoldDivider />

      {/* ── Members — light ── */}
      <section style={{ backgroundColor: C.softWhite }}>
        <div className="vk-company-wrap">

          {loading ? (
            <div className="flex justify-center py-24">
              <div className="h-10 w-10 animate-spin rounded-full border-2"
                style={{ borderColor: C.gold, borderTopColor: 'transparent' }} />
            </div>
          ) : failed ? (
            <div role="alert" className="py-12 text-center" style={{ color: C.charcoal }}>
              <p>{labels.loadError}</p>
              <button type="button" onClick={retry} className="mt-4 rounded-full border px-5 py-2 cursor-pointer">
                {labels.retry}
              </button>
            </div>
          ) : members.length === 0 ? (
            <p className="vk-team-invitation vk-team-intro">{cms('emptyText', t.teamPage.empty)}</p>
          ) : (
            <div className="vk-person-grid" data-count={members.length}>
              {members.map((m, i) => {
                const { interactive, imageLabel, role, bio } = profiles.get(m)
                const card = {
                  className: 'vk-person-card', variants: fadeUp, initial,
                  whileInView: 'visible', viewport: { once: true }, custom: i % 4,
                }
                const content = <>
                  <Portrait key={m.photoCropUrl || m.photo} member={m} image={m.photoCropUrl || m.photo} original={m.photo} />
                  <span className="vk-person-caption">
                    <span>
                      <b dir="auto">{m.name}</b>
                      {role && <small>{role}</small>}
                      {imageLabel && (
                        <span className="vk-person-image-count">
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                            <rect x="3" y="4" width="18" height="16" rx="3" />
                            <circle cx="9" cy="9" r="1.5" />
                            <path d="m4 18 5-5 3 3 5-6 4 5" />
                          </svg>
                          {imageLabel}
                        </span>
                      )}
                    </span>
                    {interactive && <span className="vk-person-more" aria-hidden="true">↗</span>}
                  </span>
                </>
                return interactive ? (
                  <motion.button {...card} key={m._id} type="button"
                    onClick={() => setSelected(m)}
                    aria-label={`${m.name} — ${t.teamPage?.viewProfile || 'View Profile'}`}
                    aria-haspopup="dialog"
                    aria-description={[role, imageLabel, bio].filter(Boolean).join(' · ') || undefined}
                  >{content}</motion.button>
                ) : <motion.div {...card} key={m._id}>{content}</motion.div>
              })}
            </div>
          )}
        </div>
      </section>

      {/*
       * A member hidden or deleted while their profile is open would leave a
       * modal describing something the list no longer has, so selection is
       * resolved against the CURRENT list rather than the captured object.
       */}
      <AnimatePresence>
        {selectedProfile?.interactive && (
          <MemberModal member={selectedMember} profile={selectedProfile} onClose={() => setSelected(null)} t={t} language={language} />
        )}
      </AnimatePresence>
    </div>
  )
}
