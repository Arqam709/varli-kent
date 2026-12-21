import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useLanguage } from '../contexts/LanguageContext'
import { homeUI } from '../lib/homeUI.js'
import { visitorLanguages as LANGS } from '../locales/publicCatalog.js'
import './navbar.css'

const SERVICE_ROUTES = [
  { to: '/architecture', key: 'architecture' },
  { to: '/interior-design', key: 'interior' },
  { to: '/renovation', key: 'renovation' },
  { to: '/construction', key: 'construction' },
  { to: '/properties', key: 'realestate' },
]

function ChevronIcon() {
  return (
    <svg aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  )
}

// These are navigation disclosures. Keeping ordinary links inside lets Tab,
// Shift+Tab and the browser's open-in-new-tab commands work as expected.
function Dropdown({ id, label, accessibleName, children }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  const trigger = useRef(null)
  const location = useLocation()

  useEffect(() => { setOpen(false) }, [location.key])

  useEffect(() => {
    if (!open) return
    const outside = event => {
      if (!root.current?.contains(event.target)) setOpen(false)
    }
    const onKey = event => {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="vk-nav-dropdown" ref={root}>
      <button type="button" aria-expanded={open} aria-controls={id} aria-label={accessibleName}
        ref={trigger} onClick={() => setOpen(value => !value)}>
        {label}<ChevronIcon />
      </button>
      <div id={id} className="vk-nav-popover" hidden={!open} onClick={event => {
        const action = event.target.closest('button, a')
        if (!action) return
        setOpen(false)
        if (action.tagName === 'BUTTON') trigger.current?.focus()
      }}>
        {children}
      </div>
    </div>
  )
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false)
  const drawer = useRef(null)
  const { isLoggedIn, portal, user, logout } = useAuth()
  const { language, setLanguage, t } = useLanguage()
  const ui = homeUI(language)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    // Only dispatch at the threshold. Avoid a React update on every scroll event.
    let previous
    const onScroll = () => {
      const next = window.scrollY > 50
      if (next === previous) return
      previous = next
      setScrolled(next)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 75rem)')
    const closeOnDesktop = () => { if (desktop.matches) drawer.current?.close() }
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [])

  useEffect(() => { drawer.current?.close() }, [location.key])

  const closeMobile = () => drawer.current?.close()
  const handleLogout = async () => {
    closeMobile()
    await logout()
    navigate('/')
  }

  const services = [
    ...SERVICE_ROUTES.map(({ to, key }) => ({ to, label: t.services.items[key].label })),
    { to: '/kentsel-donusum-kat-karsiligi', label: ui.renewal },
  ]
  const pages = [
    { to: '/about', label: ui.about },
    { to: '/team', label: t.nav.team },
    { to: '/#references', label: ui.references },
  ]
  const policies = t.documents.map(({ path, title }) => ({ to: path, label: title }))
  const contact = [
    { to: '/contact', label: t.nav.contact },
  ]
  const links = (items, onClick) => items.map(({ to, label }) => (
    <Link key={to} to={to} onClick={onClick}
      aria-current={location.pathname + location.hash === to ? (to.includes('#') ? 'location' : 'page') : undefined}>
      {label}
    </Link>
  ))
  const languages = LANGS.map(([code, label]) => (
    <button key={code} type="button" aria-pressed={language === code}
      aria-label={t.accessibility.switchLanguage.replace('{language}', code.toUpperCase())}
      onClick={() => setLanguage(code)}>
      <span lang={code} dir="auto">{label}</span>
    </button>
  ))
  const logo = (
    <Link className="vk-nav-logo" dir="ltr" to="/" aria-label={t.accessibility.homeLink} onClick={closeMobile}>
      <img alt="" width="32" height="32" src="/favicon.png" />
      VARLI<span> KENT</span><span className="sr-only">{t.nav.home}</span>
    </Link>
  )

  const solidNavStyle = {
    // Keep text legible without filtering every frame behind the fixed bar.
    backgroundColor: 'rgba(var(--vk-dark-rgb), 0.93)',
    backgroundImage:
      'radial-gradient(ellipse 80% 180% at 50% -30%, rgba(var(--vk-green-rgb), 0.30) 0%, transparent 70%)',
    borderBottom: '1px solid rgba(var(--vk-gold-rgb), 0.20)',
    boxShadow: '0 8px 30px rgba(var(--vk-dark-rgb), 0.30)',
  }
  const LIGHT_FROM_TOP_ROUTES = ['/favourites']
  const startsLight = LIGHT_FROM_TOP_ROUTES.includes(location.pathname)
  const navSolid = scrolled || startsLight

  return (
    <>
      <nav aria-label={t.accessibility.mainNavigation} className="vk-nav"
        style={navSolid ? solidNavStyle : { backgroundColor: 'transparent' }}>
        <div className="vk-nav-bar" style={{ color: 'rgba(255,255,255,0.8)' }}>
          {logo}
          <div className="vk-nav-links">
            <Dropdown id="vk-nav-services" label={t.nav.services}>
              {links(services)}
            </Dropdown>
            {links(pages)}
            <div className="vk-contact-menu">
              {links(contact)}
              <Dropdown id="vk-nav-legal" label={null} accessibleName={t.privacyPolicy.label}>
                {links(policies)}
              </Dropdown>
            </div>
          </div>

          <div className="vk-nav-actions">
            <Dropdown id="vk-nav-languages" accessibleName={t.nav.language + ' · ' + language.toUpperCase()}
              label={<><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <circle cx="12" cy="12" r="9.5" /><ellipse cx="12" cy="12" rx="4.5" ry="9.5" /><path d="M2.5 12h19" />
              </svg>{language.toUpperCase()}</>}>
              {languages}
            </Dropdown>

            {isLoggedIn ? (
              <Dropdown id="vk-nav-account" label={<>
                {user?.avatar && <img src={user.avatar} alt="" width="28" height="28" />}
                <span>{user?.name?.split(' ')[0] || t.nav.settings}</span>
              </>}>
                <Link to="/favourites">{t.nav.favourites}</Link>
                <Link to="/settings">{t.nav.settings}</Link>
                {portal && (
                  <Link to={portal.to}>
                    {portal.to === '/admin/dashboard' ? t.nav.dashboard : t.settingsPage.agentPanel}
                  </Link>
                )}
                <button type="button" onClick={handleLogout}>{t.nav.signOut}</button>
              </Dropdown>
            ) : (
              <>
                <Link to="/login">{t.nav.signIn}</Link>
                <Link to="/register" className="vk-nav-register">{t.nav.register}</Link>
              </>
            )}
          </div>

          <button type="button" className="vk-nav-hamburger" aria-label={t.accessibility.openMenu}
            aria-controls="vk-nav-drawer" aria-haspopup="dialog" onClick={() => drawer.current?.showModal()}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeWidth="1.5" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </nav>

      <dialog ref={drawer} id="vk-nav-drawer" className="vk-scroll-gold" aria-label={t.accessibility.navigationMenu}
        onClose={() => setMobileServicesOpen(false)}>
        <div className="vk-drawer-header">
          {logo}
          <button type="button" onClick={closeMobile} aria-label={t.accessibility.closeMenu}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeWidth={1.5} d="M5 19L19 5M5 5l14 14" />
            </svg>
          </button>
        </div>
        {/* Named by the surrounding dialog; one 'Main navigation' landmark per page. */}
        <nav>
          <button type="button" aria-expanded={mobileServicesOpen} aria-controls="vk-drawer-services"
            onClick={() => setMobileServicesOpen(value => !value)}>
            {t.nav.services}<ChevronIcon />
          </button>
          <div id="vk-drawer-services" hidden={!mobileServicesOpen}>
            {links(services, closeMobile)}
          </div>
          {links(pages, closeMobile)}
          <div className="vk-contact-menu">
            {links(contact, closeMobile)}
            <Dropdown id="vk-mobile-legal" label={null} accessibleName={t.privacyPolicy.label}>
              {links(policies, closeMobile)}
            </Dropdown>
          </div>
        </nav>

        <p className="vk-drawer-label">{t.nav.language}</p>
        <div className="vk-drawer-languages">{languages}</div>
        <div className="vk-drawer-auth">
          {isLoggedIn ? (
            <>
              <Link to="/favourites" onClick={closeMobile}>{t.nav.favourites}</Link>
              <Link to="/settings" onClick={closeMobile}>{t.nav.settings}</Link>
              {portal && (
                <Link to={portal.to} onClick={closeMobile}>
                  {portal.to === '/admin/dashboard' ? t.nav.dashboard : t.settingsPage.agentPanel}
                </Link>
              )}
              <button type="button" onClick={handleLogout}>{t.nav.signOut}</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={closeMobile}>{t.nav.signIn}</Link>
              <Link to="/register" className="vk-nav-register" onClick={closeMobile}>{t.nav.register}</Link>
            </>
          )}
        </div>
      </dialog>
    </>
  )
}
