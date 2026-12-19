// Localization Phase 2 — public pages really render in the active language.
//
// Real pages in a real browser; every API call is answered here, nothing
// leaves the machine. Run from frontend/:
//   node --test tests/browser/publicLocalization.test.js
import test, { before, after } from 'node:test'
import assert from 'node:assert/strict'
import { chromium, expect } from '@playwright/test'
import { createServer } from 'vite'
import { readFile } from 'node:fs/promises'
import translations from '../../src/locales/publicCatalog.js'
import { enquiryCopy } from '../../src/lib/enquiry.js'
import { buildingGuide } from '../../src/lib/architectureBuild.js'
import { serviceBrief } from '../../src/lib/serviceBrief.js'
import { localeFor } from '../../src/lib/locale.js'

let server
let publicServer
let browser
let base
const FIXTURE = '/__public-l10n.html'

// One harness, one screen per page under test (picked by ?screen=), plus a tiny language
// switcher so a test can change language WITHOUT reloading the page.
const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><div id="root"></div><script type="module">
import React from 'react'; import {createRoot} from 'react-dom/client'; import {MemoryRouter,Routes,Route} from 'react-router-dom';
import {LanguageProvider,useLanguage} from '/src/contexts/LanguageContext.jsx'; import {AuthProvider} from '/src/contexts/AuthContext.jsx';
import {FavouritesProvider} from '/src/contexts/FavouritesContext.jsx'; import {ToastContainer} from 'react-toastify';
import PropertyDetailsPage from '/src/pages/PropertyDetailsPage.jsx'; import ContactPage from '/src/pages/ContactPage.jsx';
import ResetPassword from '/src/pages/ResetPassword.jsx'; import Navbar from '/src/components/Navbar.jsx'; import '/src/index.css';
import ArchitecturePage from '/src/pages/ArchitecturePage.jsx'; import {SiteSettingsProvider} from '/src/contexts/SiteSettingsContext.jsx';
import ConstructionPage from '/src/pages/ConstructionPage.jsx'; import LoginPage from '/src/pages/LoginPage.jsx'; import RegisterPage from '/src/pages/RegisterPage.jsx';
import PropertyCard from '/src/components/PropertyCard.jsx'; import {GoogleOAuthProvider} from '@react-oauth/google';
import {ThemeProvider} from '/src/contexts/ThemeContext.jsx'; import {ChatProvider} from '/src/contexts/ChatContext.jsx';
import SettingsPage from '/src/pages/SettingsPage.jsx'; import FavouritesPage from '/src/pages/FavouritesPage.jsx'; import ForgotPassword from '/src/pages/ForgotPassword.jsx';
import RenovationPage from '/src/pages/RenovationPage.jsx'; import InteriorDesignPage from '/src/pages/InteriorDesignPage.jsx';
import ProtectedRoute from '/src/components/ProtectedRoute.jsx'; import HomePage from '/src/pages/HomePage.jsx'; import AboutPage from '/src/pages/AboutPage.jsx';
const e=React.createElement;
const card=(extra)=>({district:'Kadıköy',address:'Fixture Sokak 1',status:'Available',beds:2,baths:1,sqm:90,images:[],...extra});
const CARDS=[card({_id:'c1',title:'Rent Fixture',listingType:'Rent',propertyType:'Apartment',price:2500,priceLabel:'$'}),
  card({_id:'c2',title:'Sale Fixture',listingType:'Sale',propertyType:'Villa',price:1250000,priceLabel:'€'}),
  card({_id:'c3',title:'On Request Fixture',listingType:'Rent',propertyType:'Office',price:null,priceLabel:''})];
const Switcher=()=>{const {setLanguage}=useLanguage();return e('div',{id:'switcher'},['en','tr','ar','de','ru','ur'].map(l=>e('button',{key:l,id:'set-'+l,onClick:()=>setLanguage(l)},l)))};
const screen=new URLSearchParams(location.search).get('screen');
const entry={details:'/properties/p1',contact:'/contact',reset:'/reset-password?token=abc',resetNoToken:'/reset-password',navbar:'/',architecture:'/architecture',construction:'/construction',login:'/login',register:'/register',cards:'/cards',settings:'/settings',favourites:'/favourites',forgot:'/forgot-password',renovation:'/renovation',interior:'/interior-design',home:'/home',about:'/about'}[screen];
createRoot(document.getElementById('root')).render(e(GoogleOAuthProvider,{clientId:'fixture-client'},e(MemoryRouter,{initialEntries:[entry]},e(LanguageProvider,null,e(AuthProvider,null,e(ThemeProvider,null,e(ChatProvider,null,e(FavouritesProvider,null,
  e(Switcher),e(ToastContainer),
  e(Routes,null,
    e(Route,{path:'/properties/:id',element:e(PropertyDetailsPage)}),
    e(Route,{path:'/contact',element:e(SiteSettingsProvider,null,e(ContactPage))}),
    e(Route,{path:'/architecture',element:e(ArchitecturePage)}),
    e(Route,{path:'/reset-password',element:e(ResetPassword)}),
    e(Route,{path:'/construction',element:e(ConstructionPage)}),
    e(Route,{path:'/login',element:e(LoginPage)}),
    e(Route,{path:'/register',element:e(RegisterPage)}),
    e(Route,{path:'/cards',element:e('div',{id:'cards'},CARDS.map(p=>e(PropertyCard,{key:p._id,property:p})))}),
    e(Route,{path:'/settings',element:e(ProtectedRoute,null,e(SettingsPage))}),
    e(Route,{path:'/favourites',element:e(ProtectedRoute,null,e(FavouritesPage))}),
    e(Route,{path:'/forgot-password',element:e(ForgotPassword)}),
    e(Route,{path:'/renovation',element:e(RenovationPage)}),
    e(Route,{path:'/interior-design',element:e(InteriorDesignPage)}),
    e(Route,{path:'/home',element:e(HomePage)}),
    e(Route,{path:'/about',element:e(AboutPage)}),
    e(Route,{path:'/',element:e(Navbar)}))))))))));
</script></body></html>`

// Keep normal dev-server coverage for labelled previews. Also exercise the
// public branch of the components with production env flags, without
// rewriting any component code or contacting a deployment.
const fixtureServer = (production) => createServer({
  // Vite invalidates the dependency cache when define changes.
  ...(production ? { cacheDir: 'node_modules/.vite-public-localization' } : {}),
  define: {
    'import.meta.env.DEV': !production,
    'import.meta.env.VITE_VERCEL_ENV': JSON.stringify(production ? 'production' : 'preview'),
  },
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 0 },
  plugins: [{
    name: 'public-l10n-fixture',
    enforce: 'pre',
    async load(id) {
      if (id.replaceAll('\\', '/').endsWith('/src/index.css')) {
        return (await readFile(id, 'utf8')).replace('@import "tailwindcss";', '@import "tailwindcss" source(none);\n@source ".";')
      }
    },
    configureServer(vite) {
      vite.middlewares.use(async (req, res, next) => {
        if (!req.url.startsWith(FIXTURE) || req.url.includes('html-proxy')) return next()
        try {
          res.setHeader('Content-Type', 'text/html')
          res.end(await vite.transformIndexHtml(FIXTURE, html))
        } catch (error) {
          next(error)
        }
      })
    },
  }],
})

before(async () => {
  server = await fixtureServer(false)
  await server.listen()
  base = `http://127.0.0.1:${server.httpServer.address().port}`
  browser = await chromium.launch({ headless: true })
})

after(async () => {
  await browser?.close()
  await publicServer?.close()
  await server?.close()
})

const PROPERTY = {
  _id: 'p1',
  title: 'Bosphorus Villa',
  district: 'Sarıyer',
  address: 'Yalı Caddesi 5',
  listingType: 'Sale',
  propertyType: 'Villa',
  status: 'Available',
  price: 4500000,
  beds: 5,
  baths: 4,
  sqm: 420,
  images: [],
  description: '',
  agentEmail: 'agent@example.test',
  agentPhone: '+90 555 000 0000',
  agentName: 'Fixture Agent',
}

// A canned reply for an auth route, or 'abort' for a request that never gets one.
const answer = (route, reply) => (reply === 'abort' ? route.abort() : route.fulfill(reply || { status: 200, json: { success: true } }))

// A signed-in visitor, for the screens that need one.
const USER = { _id: 'fixture-user', role: 'user', name: 'Fixture Visitor', email: 'visitor@example.test', themePreference: 'default', createdAt: '2025-01-02T12:00:00Z' }

// `replies` is read on every request, so a test can change what the server
// says between two submissions without reloading the page.
async function open(t, screen, { language = 'tr', resetReply, loginReply, registerReply, property = PROPERTY, user = null, replies = {}, palettes = {}, pageContent = null, production = false } = {}) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  page.setDefaultTimeout(15000)
  t.after(() => page.close())
  page.on('pageerror', (error) => console.error('Fixture page error:', error.message))

  await page.addInitScript(({ lang, user }) => {
    localStorage.setItem('vk_lang', lang)
    localStorage.setItem('vk_lang_explicit', '1')
    localStorage.setItem('vk_lang_default_migrated', '1')
    if (user) {
      localStorage.setItem('varlikent_token', 'isolated-fixture-token')
      localStorage.setItem('varlikent_user', JSON.stringify(user))
    }
  }, { lang: language, user })

  if (production && !publicServer) {
    publicServer = await fixtureServer(true)
    await publicServer.listen()
  }
  const origin = production ? `http://127.0.0.1:${publicServer.httpServer.address().port}` : base
  const calls = []
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url())
    if (!url.pathname.includes('/api/')) return url.origin === origin ? route.continue() : route.abort()
    const path = url.pathname.split('/api')[1]
    calls.push({ path, method: route.request().method() })

    if (path === '/properties/p1') return route.fulfill({ json: { success: true, property } })
    if (path === '/auth/login') return answer(route, loginReply)
    if (path === '/auth/register') return answer(route, registerReply)
    if (path === '/auth/me') return route.fulfill({ json: { user } })
    if (path === '/users/me/profile') return answer(route, replies.profile || { status: 200, json: { success: true, user } })
    if (path === '/users/me/password') return answer(route, replies.password)
    if (path === '/contact') return answer(route, replies.contact)
    if (path === '/projects/featured') return route.fulfill({ json: { success: true, project: replies.project || null } })
    if (path === '/settings') return route.fulfill({ json: { success: true, settings: replies.settings || null } })
    if (path === '/about') return route.fulfill({ json: { success: true, about: replies.about || null } })
    if (path === '/users/favourites') return route.fulfill({ json: { favourites: [] } })
    if (path === '/chat/conversations') return route.fulfill({ json: { conversations: [] } })
    if (path === '/showroom/interior') return route.fulfill({ json: { success: true, images: replies.images || [] } })
    if (path === '/showroom/renovation') return route.fulfill({ json: { success: true, images: replies.images || [] } })
    if (path === '/reviews') return answer(route, replies.reviews || { json: { success: true, reviews: [] } })
    if (path.startsWith('/studio-palette/')) return route.fulfill({ json: { success: true, palette: palettes[path.split('/').pop()] || null } })
    if (path === '/properties') return route.fulfill({ json: { success: true, properties: [] } })
    if (path.startsWith('/page-content/')) return route.fulfill({ json: pageContent || { fields: {}, sections: {} } })
    if (path === '/auth/reset-password') {
      return route.fulfill(resetReply || { status: 200, json: { success: true } })
    }
    return route.fulfill({ json: { success: true } })
  })

  await page.goto(`${origin}${FIXTURE}?screen=${screen}`, { waitUntil: 'domcontentloaded', timeout: 60000 })
  return { page, calls }
}

// What every account screen (login, register, password reset, settings,
// favourites) must report: its own translated tab title, the site description
// in the visitor's language, and a request not to be indexed.
async function expectAccountMetadata(page, lang, title) {
  await expect.poll(() => page.title()).toBe(`${title} | Varlı Kent`)
  assert.equal(await page.locator('meta[name="description"]').getAttribute('content'), translations[lang].seoDescriptions.site)
  assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'), 'noindex, nofollow')
}

const fill = (template, values) => Object.entries(values).reduce((text, [k, v]) => text.replace(`{${k}}`, v), template)

// ── Property details ─────────────────────────────────────────────────────
test('property details renders its interface in Turkish, leaving raw enum values for Phase 4', async (t) => {
  const { page } = await open(t, 'details')
  const tr = translations.tr
  const pd = tr.propertyDetails

  await expect(page.getByRole('heading', { name: pd.aboutTitle })).toBeVisible({ timeout: 45000 })

  for (const text of [pd.propertyTypeLabel, pd.listingTypeLabel, pd.districtLabel, pd.statusLabel, pd.price, pd.save, pd.callAgent, pd.emailAgent, tr.contactPage.formHeading, tr.nav.home, tr.nav.properties]) {
    await expect(page.getByText(text, { exact: true }).first()).toBeVisible()
  }
  await expect(page.getByText(tr.propertyCard.forSale, { exact: true }).first()).toBeVisible()
  await expect(page.getByText(pd.defaultDescription)).toBeVisible()
  await expect(page.getByText(`Yalı Caddesi 5, Sarıyer, ${tr.propertyCard.istanbul}`)).toBeVisible()
  await expect(page.getByPlaceholder(tr.contactPage.namePlaceholder)).toBeVisible()

  // 9–11. The enum VALUES are localized too (Phase 3); the data is not.
  const overview = page.locator('div.grid.grid-cols-2.gap-4.text-sm')
  for (const [label, value] of [
    [pd.propertyTypeLabel, tr.enums.propertyType.Villa],
    [pd.listingTypeLabel, tr.enums.listingType.Sale],
    [pd.statusLabel, tr.enums.propertyStatus.Available],
  ]) {
    await expect(overview.locator('div').filter({ hasText: label }).first()).toContainText(value)
  }
  assert.equal(tr.enums.propertyStatus.Available, 'Mevcut')
  assert.equal(tr.enums.listingType.Sale, 'Satılık')

  const body = await page.locator('body').innerText()
  for (const english of ['About This Property', 'Listed by', 'Email Agent', 'Call Agent', 'Send a Message', 'Property Type', 'Listing Type', 'Similar Properties', 'For Sale', 'Back to Listings', 'Available']) {
    assert.ok(!body.includes(english), `"${english}" still shown in Turkish`)
  }

  assert.equal(await page.title(), `${fill(tr.seo.propertyTitle, { title: 'Bosphorus Villa', district: 'Sarıyer' })} | Varlı Kent`)

  // Outgoing links speak Turkish too.
  const mailto = await page.getByRole('link', { name: pd.emailAgent }).getAttribute('href')
  assert.ok(decodeURIComponent(mailto).includes(fill(pd.emailSubject, { title: 'Bosphorus Villa' })), mailto)
})

test('property details: the document title follows a language change without reloading', async (t) => {
  const { page } = await open(t, 'details')
  await expect(page.getByRole('heading', { name: translations.tr.propertyDetails.aboutTitle })).toBeVisible({ timeout: 45000 })
  assert.match(await page.title(), /İstanbul \| Varlı Kent$/)

  for (const lang of ['de', 'ru', 'en']) {
    await page.click(`#set-${lang}`)
    const expected = `${fill(translations[lang].seo.propertyTitle, { title: 'Bosphorus Villa', district: 'Sarıyer' })} | Varlı Kent`
    await expect.poll(() => page.title()).toBe(expected)
    await expect(page.getByRole('heading', { name: translations[lang].propertyDetails.aboutTitle })).toBeVisible()
    // The status VALUE follows the language as well.
    await expect(page.getByText(translations[lang].enums.propertyStatus.Available, { exact: true }).first()).toBeVisible()
  }
})

test('property details: not-found state is translated', async (t) => {
  const page = await browser.newPage()
  t.after(() => page.close())
  await page.addInitScript(() => { localStorage.setItem('vk_lang', 'tr'); localStorage.setItem('vk_lang_explicit', '1') })
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url())
    if (!url.pathname.includes('/api/')) return url.origin === base ? route.continue() : route.abort()
    return route.fulfill({ status: 404, json: { success: false } })
  })
  await page.goto(`${base}${FIXTURE}?screen=details`, { waitUntil: 'domcontentloaded', timeout: 60000 })

  await expect(page.getByRole('heading', { name: translations.tr.propertyDetails.notFound })).toBeVisible({ timeout: 45000 })
  await expect(page.getByRole('link', { name: translations.tr.propertyDetails.backToListings })).toBeVisible()
  assert.equal(await page.title(), `${translations.tr.seo.propertyDetails} | Varlı Kent`)
})

// ── Contact ──────────────────────────────────────────────────────────────
test('contact page: office hours, labels and title are Turkish', async (t) => {
  const { page } = await open(t, 'contact')
  const c = translations.tr.contactPage

  await expect(page.getByText(c.officeHours, { exact: true })).toBeVisible({ timeout: 45000 })
  for (const text of [c.weekdays, c.saturday, c.sunday, c.nameLabel, c.messageLabel, c.responseNotice]) {
    await expect(page.getByText(text, { exact: true }).first()).toBeVisible()
  }
  await expect(page.locator('dl dd')).toHaveText(['09:00 – 19:00', '10:00 – 18:00', '10:00 – 18:00'])
  await expect(page.locator('a[href^="tel:"]')).toHaveAttribute('href', 'tel:+905331664910')
  await expect(page.locator('a[href^="https://wa.me/"]')).toHaveAttribute('href', /^https:\/\/wa\.me\/905331664910\?text=/)
  await expect(page.locator('a[href*="Levent"], a[href*="905301234567"]')).toHaveCount(0)
  await expect(page.getByPlaceholder(c.emailPlaceholder)).toBeVisible()
  assert.equal(await page.title(), `${translations.tr.seo.contact} | Varlı Kent`)

  const body = await page.locator('body').innerText()
  for (const english of ['Office Hours', 'Monday – Friday', 'Saturday', 'Sunday', 'View on Maps', 'Full Name', 'within 24 hours']) {
    assert.ok(!body.includes(english), `"${english}" still shown in Turkish`)
  }
})

test('contact: saved office channels and map override defaults with a translated link', async (t) => {
  const settings = { _id: 'hq', address: 'Fixture Sokak', mapsUrl: 'https://example.test/map', phone: '0532 111 22 33', whatsapp: '0532 111 22 44' }
  const { page } = await open(t, 'contact', { replies: { settings } })
  await expect(page.getByRole('link', { name: translations.tr.contactPage.viewOnMaps })).toHaveAttribute('href', settings.mapsUrl, { timeout: 45000 })
  await expect(page.locator('a[href^="tel:"]')).toHaveAttribute('href', 'tel:+905321112233')
  await expect(page.locator('a[href^="https://wa.me/"]')).toHaveAttribute('href', /^https:\/\/wa\.me\/905321112244\?text=/)
})

// ── Reset password ───────────────────────────────────────────────────────
for (const lang of ['en', 'tr', 'ar', 'de', 'ru', 'ur']) {
  test(`reset password renders in ${lang}`, async (t) => {
    const { page } = await open(t, 'reset', { language: lang })
    const r = translations[lang].resetPasswordPage

    await expect(page.getByRole('heading', { name: r.title })).toBeVisible({ timeout: 45000 })
    await expectAccountMetadata(page, lang, r.title)
    await expect(page.getByLabel(r.newPassword)).toBeVisible()
    await expect(page.getByLabel(r.confirmPassword)).toBeVisible()
    await expect(page.getByRole('button', { name: r.resetButton })).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('dir', ['ar', 'ur'].includes(lang) ? 'rtl' : 'ltr')
  })
}

test('reset password: validation and a server refusal are shown in Turkish, not the server\'s English', async (t) => {
  const { page } = await open(t, 'reset', {
    resetReply: { status: 400, json: { success: false, message: 'Reset link is invalid or has expired.' } },
  })
  const r = translations.tr.resetPasswordPage

  await expect(page.getByRole('heading', { name: r.title })).toBeVisible({ timeout: 45000 })
  await page.getByLabel(r.newPassword).fill('123')
  await page.getByLabel(r.confirmPassword).fill('123')
  await page.getByRole('button', { name: r.resetButton }).click()
  await expect(page.getByText(r.passwordTooShort)).toBeVisible()

  await page.getByLabel(r.newPassword).fill('longenough')
  await page.getByLabel(r.confirmPassword).fill('different1')
  await page.getByRole('button', { name: r.resetButton }).click()
  await expect(page.getByText(r.passwordMismatch)).toBeVisible()

  await page.getByLabel(r.confirmPassword).fill('longenough')
  await page.getByRole('button', { name: r.resetButton }).click()
  await expect(page.getByText(r.resetFailed)).toBeVisible()
  assert.ok(!(await page.locator('body').innerText()).includes('Reset link is invalid'), 'the server message is not shown')
})

test('reset password without a token shows the translated invalid-link screen', async (t) => {
  const { page } = await open(t, 'resetNoToken')
  const r = translations.tr.resetPasswordPage
  await expect(page.getByRole('heading', { name: r.invalidLinkTitle })).toBeVisible({ timeout: 45000 })
  await expect(page.getByText(r.invalidLinkBody)).toBeVisible()
  await expect(page.getByRole('link', { name: r.requestNewLink })).toBeVisible()
})

// ── Navbar ───────────────────────────────────────────────────────────────
test('navbar landmarks and the mobile language heading are translated', async (t) => {
  const { page } = await open(t, 'navbar')
  const a = translations.tr.accessibility

  await expect(page.getByRole('navigation', { name: a.mainNavigation })).toBeAttached({ timeout: 45000 })
  await expect(page.getByRole('link', { name: a.homeLink })).toBeAttached()

  await page.setViewportSize({ width: 390, height: 800 })
  await page.getByRole('button', { name: a.openMenu }).click()
  const drawer = page.getByRole('dialog', { name: a.navigationMenu })
  await expect(drawer).toBeVisible()
  await expect(drawer.getByText(translations.tr.nav.language, { exact: true })).toBeVisible()
  await expect(drawer.getByRole('button', { name: a.closeMenu })).toBeVisible()
})

// ══════════ Public localization gaps — all six languages ══════════
//
// Everything below is checked in en, tr, ar, de, ru and ur: the earlier phases
// were verified in Turkish while German, Russian and Urdu fell back to English.
const LANGS = ['en', 'tr', 'ar', 'de', 'ru', 'ur']
const direction = (lang) => (['ar', 'ur'].includes(lang) ? 'rtl' : 'ltr')
// What the fixture server says in its `message`. Deliberately not a sentence
// from any catalogue, so "it is not on the page" cannot pass by coincidence.
const SERVER_TEXT = 'RAW-SERVER-SENTENCE-9f3a'

// textContent, not innerText: it includes sections still waiting for their
// scroll-in animation, and is not altered by CSS text-transform.
const bodyText = async (page) => (await page.evaluate(() => document.body.textContent)).replace(/\s+/g, ' ')
const metaDescription = (page) => page.locator('meta[name="description"]').getAttribute('content')
// Digits as THIS browser formats them for the language's locale.
const amountIn = (page, lang, value) => page.evaluate(([n, locale]) => n.toLocaleString(locale), [value, localeFor(lang)])

// ── Construction page ────────────────────────────────────────────────────
const constructionStrings = (lang) => {
  const c = translations[lang].constructionPage
  return {
    services: c.services.flatMap((item) => [item.title, item.desc]),
    process: c.processSteps.map((item) => item.label),
    seismic: c.seismicItems.flatMap((item) => [item.title, item.desc]),
    steps: buildingGuide(lang).steps.map(([label]) => label),
  }
}

for (const lang of LANGS) {
  test(`construction page: services, process, seismic items and metadata render in ${lang}`, async (t) => {
    const { page } = await open(t, 'construction', { language: lang })
    const c = translations[lang].constructionPage

    await expect(page.getByRole('heading', { level: 1, name: c.h1 })).toBeAttached({ timeout: 45000 })
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    await expect(page.locator('html')).toHaveAttribute('dir', direction(lang))

    const text = await bodyText(page)
    for (const [section, strings] of Object.entries(constructionStrings(lang))) {
      for (const string of strings) assert.ok(text.includes(string), `${lang} ${section}: "${string}" is not rendered`)
    }
    if (lang !== 'en') {
      for (const [section, strings] of Object.entries(constructionStrings('en'))) {
        if (section === 'steps') continue // short stage names may share words with localised text
        for (const string of strings) assert.ok(!text.includes(string), `${lang} ${section}: English "${string}" is still rendered`)
      }
    }

    assert.equal(await page.title(), `${translations[lang].seo.construction} | Varlı Kent`)
    assert.equal(await metaDescription(page), translations[lang].seoDescriptions.construction)
    assert.equal(await page.locator('meta[property="og:description"]').getAttribute('content'), translations[lang].seoDescriptions.construction)
  })
}

test('construction page: lists and meta description follow a language change without reloading', async (t) => {
  const { page } = await open(t, 'construction')
  await expect(page.getByRole('heading', { level: 1, name: translations.tr.constructionPage.h1 })).toBeAttached({ timeout: 45000 })

  for (const lang of ['de', 'ur', 'ru']) {
    await page.click(`#set-${lang}`)
    await expect.poll(() => metaDescription(page)).toBe(translations[lang].seoDescriptions.construction)
    await expect(page.locator('html')).toHaveAttribute('dir', direction(lang))
    const text = await bodyText(page)
    const c = translations[lang].constructionPage
    assert.ok(text.includes(c.services[0].title) && text.includes(c.processSteps[0].label) && text.includes(c.seismicItems[0].title), lang)
    assert.ok(!text.includes(translations.tr.constructionPage.services[0].title), `${lang}: the Turkish list is gone`)
  }
})

for (const screen of ['architecture', 'construction', 'interior', 'renovation']) {
  test(`${screen}: public copy, request checklist and quote links without demo claims`, async (t) => {
    const { page } = await open(t, screen, { production: true })
    const copy = translations.tr[screen + 'Page']
    await expect(page.getByRole('heading', { level: 1, name: copy.h1 })).toBeAttached({ timeout: 45000 })
    const brief = serviceBrief('tr', screen)
    assert.equal(brief.items.length, 3)
    const interest = screen === 'interior' ? 'interior_design' : screen
    const quoteLinks = page.locator(`a[href="/contact?interest=${interest}"]`)
    if (screen === 'architecture') {
      await expect(quoteLinks).toHaveCount(1)
      const plot = page.locator('.va-plot')
      await expect(plot.locator('input')).toHaveCount(7)
      await plot.locator('[name="province"]').fill('İstanbul')
      await plot.locator('[name="parcel"]').fill('445')
      await plot.locator('[type=submit]').click()
      const dialog = page.locator('.vk-home-quote')
      await expect(dialog.locator('textarea')).toHaveValue(/İstanbul[\s\S]*445/)
      await expect(dialog.locator('select')).toHaveValue('Architecture')
      await dialog.locator('.vq-close').click()
    } else {
      await expect(page.locator('.vk-service-brief p')).toHaveText(brief.heading)
      await expect(page.locator('.vk-service-brief li')).toHaveText(brief.items)
      await expect(quoteLinks).toHaveCount(2)
    }
    const text = await bodyText(page)
    assert.ok(text.includes(copy.ctaBody))
    assert.doesNotMatch(text, /30\s*dakika/i)
    assert.ok(!text.includes(enquiryCopy.tr.sample))
    if (screen === 'architecture') assert.doesNotMatch(text, /200\+|%97/)
    if (screen === 'construction') {
      assert.ok(!text.includes(copy.sampleProject.name) && !text.includes(copy.sampleProject.completion))
      await expect(page.locator('#progress > section')).toHaveCount(0)
    }
  })
}

test('construction: saved progress renders in public view without a sample completion date', async (t) => {
  const project = { name: 'Fixture Tower', phases: [{ label: 'Bölme duvarlar', pct: 34 }, { label: 'Invalid phase', pct: 123 }] }
  const { page } = await open(t, 'construction', { production: true, replies: { project } })
  const progress = page.locator('#progress')
  await expect(progress.getByRole('heading', { name: project.name })).toBeAttached({ timeout: 45000 })
  await expect(progress).toContainText('Bölme duvarlar')
  await expect(progress).toContainText('34%')
  await expect(progress).not.toContainText('Invalid phase')
  await expect(progress).not.toContainText(translations.tr.constructionPage.sampleProject.completion)
})

// ── Prices ───────────────────────────────────────────────────────────────
for (const lang of LANGS) {
  test(`property cards: rent suffix, sale price, price on request and type labels in ${lang}`, async (t) => {
    const { page } = await open(t, 'cards', { language: lang })
    const { onRequest, perMonth } = translations[lang].price

    await expect(page.getByText('Rent Fixture')).toBeVisible({ timeout: 45000 })
    await expect(page.locator('html')).toHaveAttribute('dir', direction(lang))

    const rent = perMonth.replace('{price}', `$${await amountIn(page, lang, 2500)}`)
    await expect(page.getByText(rent, { exact: true })).toBeVisible()
    // Exact, so a sale price carrying any suffix at all would not match.
    await expect(page.getByText(`€${await amountIn(page, lang, 1250000)}`, { exact: true })).toBeVisible()
    await expect(page.getByText(onRequest, { exact: true })).toBeVisible()

    for (const type of ['Apartment', 'Villa', 'Office']) {
      await expect(page.getByText(translations[lang].enums.propertyType[type], { exact: true }).first()).toBeVisible()
    }
    if (lang !== 'en') {
      const text = await bodyText(page)
      for (const english of ['Price on request', '/mo']) assert.ok(!text.includes(english), `${lang}: "${english}" is still shown`)
    }
  })

  test(`property details: rent price, price on request and generated description in ${lang}`, async (t) => {
    const tl = translations[lang]
    const rental = { ...PROPERTY, listingType: 'Rent', price: 3200, priceLabel: '€' }

    const { page } = await open(t, 'details', {
      language: lang,
      property: rental,
      replies: { contact: { status: 500, json: { success: false, message: SERVER_TEXT } } },
    })
    await expect(page.getByRole('heading', { name: tl.propertyDetails.aboutTitle })).toBeVisible({ timeout: 45000 })

    // A message that the server rejects is reported from the catalogue.
    await page.getByPlaceholder(tl.contactPage.namePlaceholder).fill('Fixture Visitor')
    await page.getByPlaceholder(tl.contactPage.emailLabel).fill('visitor@example.test')
    await page.getByPlaceholder(tl.contactPage.phoneLabel).fill('+90 555 000 00 00')
    await page.getByPlaceholder(tl.propertyDetails.whatsappMessage.replace('{title}', () => rental.title)).fill('Is this still available?')
    await page.getByRole('button', { name: tl.contactPage.sendBtn, exact: true }).click()
    await expect(page.getByText(tl.propertyDetails.messageFailed)).toBeVisible()
    assert.ok(!(await page.locator('body').innerText()).includes(SERVER_TEXT), 'the server message is not shown')
    const rent = tl.price.perMonth.replace('{price}', `€${await amountIn(page, lang, 3200)}`)
    await expect(page.getByText(rent, { exact: true })).toBeVisible()
    await expect(page.getByText(tl.enums.listingType.Rent, { exact: true }).first()).toBeVisible()
    for (const label of [tl.propertyDetails.bedrooms, tl.propertyDetails.bathrooms, tl.propertyDetails.area]) {
      await expect(page.getByText(label, { exact: true }).first()).toBeVisible()
    }

    // The fixture has no description of its own, so the summary template is used.
    const summary = fill(tl.seoDescriptions.propertySummary, {
      listing: tl.enums.listingType.Rent, title: rental.title, district: rental.district, beds: rental.beds, baths: rental.baths, sqm: rental.sqm,
    })
    assert.equal(await metaDescription(page), summary)
    if (lang !== 'en') assert.ok(!summary.includes('For Rent') && !summary.includes(' bed,'), summary)

    const second = await open(t, 'details', { language: lang, property: { ...rental, price: null } })
    await expect(second.page.getByRole('heading', { name: tl.propertyDetails.aboutTitle })).toBeVisible({ timeout: 45000 })
    await expect(second.page.getByText(tl.price.onRequest, { exact: true })).toBeVisible()
  })
}

// ── Sign-in and sign-up errors ───────────────────────────────────────────
const submitLogin = async (page, a) => {
  await page.getByLabel(a.email, { exact: true }).fill('visitor@example.test')
  await page.getByLabel(a.password, { exact: true }).fill('wrong-password')
  await page.getByRole('button', { name: a.signInButton, exact: true }).click()
}

for (const lang of LANGS) {
  test(`login: wrong credentials are reported in ${lang}, not in the server's English`, async (t) => {
    const { page } = await open(t, 'login', {
      language: lang,
      loginReply: { status: 401, json: { success: false, message: 'Invalid credentials' } },
    })
    const a = translations[lang].auth

    await expect(page.getByRole('heading', { name: a.signInTitle })).toBeVisible({ timeout: 45000 })
    await expect(page.locator('html')).toHaveAttribute('dir', direction(lang))
    await expect(page.getByPlaceholder(translations[lang].contactPage.emailPlaceholder)).toBeVisible()
    await expectAccountMetadata(page, lang, a.signInTitle)

    await submitLogin(page, a)
    await expect(page.getByText(a.invalidCredentials)).toBeVisible()
    assert.ok(!(await page.locator('body').innerText()).includes('Invalid credentials'), 'the server message is not shown')
  })

  test(`register: a taken email address is reported in ${lang}`, async (t) => {
    const { page } = await open(t, 'register', {
      language: lang,
      registerReply: { status: 400, json: { success: false, message: 'Email already in use' } },
    })
    const a = translations[lang].auth

    await expect(page.getByRole('heading', { name: a.createTitle })).toBeVisible({ timeout: 45000 })
    await expectAccountMetadata(page, lang, a.createTitle)
    await expect(page.getByPlaceholder(translations[lang].contactPage.emailPlaceholder)).toBeVisible()
    await page.getByLabel(a.fullName, { exact: true }).fill('Fixture Visitor')
    await page.getByLabel(a.email, { exact: true }).fill('taken@example.test')
    await page.getByLabel(a.password, { exact: true }).fill('longenough')
    await page.getByLabel(a.confirmPassword, { exact: true }).fill('longenough')
    await page.getByRole('button', { name: a.createButton, exact: true }).click()

    await expect(page.getByText(a.emailInUse)).toBeVisible()
    assert.ok(!(await page.locator('body').innerText()).includes('Email already in use'), 'the server message is not shown')
  })
}

for (const [name, loginReply, key, serverText] of [
  ['a server error', { status: 500, json: { success: false, message: 'Internal Server Error' } }, 'signInFailed', 'Internal Server Error'],
  ['an unreachable server', 'abort', 'networkError', 'Network Error'],
]) {
  test(`login: ${name} gets a translated message, never the raw error text`, async (t) => {
    for (const lang of ['tr', 'de', 'ur']) {
      const { page } = await open(t, 'login', { language: lang, loginReply })
      const a = translations[lang].auth
      await expect(page.getByRole('heading', { name: a.signInTitle })).toBeVisible({ timeout: 45000 })
      await submitLogin(page, a)
      await expect(page.getByText(a[key])).toBeVisible()
      const text = await page.locator('body').innerText()
      for (const english of [serverText, 'Login failed']) assert.ok(!text.includes(english), `${lang}: "${english}" is shown`)
    }
  })
}

// ══════════ Step 2B — settings errors, studio palettes, account-screen titles ══════════

// ── Settings ─────────────────────────────────────────────────────────────
const serverSays = (status) => ({ status, json: { success: false, message: SERVER_TEXT } })

for (const lang of LANGS) {
  test(`settings: title and every profile/password failure are reported in ${lang}`, async (t) => {
    const replies = {}
    const { page } = await open(t, 'settings', { language: lang, user: USER, replies })
    const s = translations[lang].settingsPage

    await expect(page.locator('#settings-name')).toBeVisible({ timeout: 45000 })
    await expect(page.locator('html')).toHaveAttribute('dir', direction(lang))
    await expectAccountMetadata(page, lang, s.accountSettings)

    // The appearance picker names every theme in the visitor's language.
    for (const theme of Object.values(translations[lang].themes)) {
      await expect(page.getByText(theme.label, { exact: true })).toBeVisible()
      await expect(page.getByText(theme.description, { exact: true })).toBeVisible()
    }
    if (lang !== 'en') {
      const picker = await page.locator('body').innerText()
      for (const theme of Object.values(translations.en.themes)) {
        assert.ok(!picker.includes(theme.label) && !picker.includes(theme.description), `${lang}: English theme "${theme.label}" is still shown`)
      }
    }

    await page.locator('#settings-current-password').fill('old-password')
    await page.locator('#settings-new-password').fill('new-password-1')
    await page.locator('#settings-confirm-password').fill('new-password-1')
    for (const [reply, key] of [
      [serverSays(401), 'toastCurrentPasswordIncorrect'],
      [serverSays(400), 'toastPasswordNotSet'],
      [serverSays(500), 'toastPasswordFailed'],
      ['abort', 'toastNetworkError'],
    ]) {
      replies.password = reply
      await page.getByRole('button', { name: s.updatePassword, exact: true }).click()
      await expect(page.getByText(s[key]).first()).toBeVisible()
    }

    for (const [reply, key] of [
      [serverSays(400), 'toastEmailInUse'],
      [serverSays(403), 'toastEmailLocked'],
      [serverSays(500), 'toastProfileFailed'],
    ]) {
      replies.profile = reply
      await page.getByRole('button', { name: s.saveChanges, exact: true }).click()
      await expect(page.getByText(s[key]).first()).toBeVisible()
    }

    assert.ok(!(await page.locator('body').innerText()).includes(SERVER_TEXT), 'the server message is never shown')
  })
}

// ── Favourites and forgot password ───────────────────────────────────────
for (const lang of LANGS) {
  test(`favourites and forgot-password set a translated, non-indexed title in ${lang}`, async (t) => {
    const favourites = await open(t, 'favourites', { language: lang, user: USER })
    const f = translations[lang].favouritesPage
    await expect(favourites.page.getByRole('heading', { level: 1, name: f.heading })).toBeVisible({ timeout: 45000 })
    await expectAccountMetadata(favourites.page, lang, f.heading)
    await expect(favourites.page.locator('html')).toHaveAttribute('dir', direction(lang))

    const forgot = await open(t, 'forgot', { language: lang })
    const p = translations[lang].forgotPasswordPage
    await expect(forgot.page.getByRole('heading', { level: 1, name: p.title })).toBeVisible({ timeout: 45000 })
    await expectAccountMetadata(forgot.page, lang, p.title)
  })
}

test('a page left for an account screen hands over its title and its robots tag', async (t) => {
  // Same document, two routes: the public page indexes, the account page does not.
  const { page } = await open(t, 'construction', { language: 'de' })
  await expect(page.getByRole('heading', { level: 1, name: translations.de.constructionPage.h1 })).toBeAttached({ timeout: 45000 })
  assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'), 'index, follow')
  assert.equal(await page.title(), `${translations.de.seo.construction} | Varlı Kent`)
})

// ── Studio palettes ──────────────────────────────────────────────────────
const paletteNames = (lang) => Object.values(translations[lang].studioPalette).flatMap((list) => Object.values(list))

// Everything a visitor can read a palette name from: each piece of page text
// and each swatch tooltip (Renovation shows its wall and floor finishes only
// there), one per line — neighbouring swatch labels have nothing between them
// in the DOM, and must not read as one long word.
const paletteSurface = (page) => page.evaluate(() => {
  const pieces = []
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) pieces.push(walker.currentNode.data)
  for (const el of document.querySelectorAll('[title]')) pieces.push(el.getAttribute('title'))
  return pieces.join('\n')
})

// As a whole name: "Beton" must not be found inside "Sichtbeton".
const mentions = (surface, name) =>
  new RegExp(`(^|[^\\p{L}])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}])`, 'u').test(surface)

const STUDIO_PAGES = { renovation: 'renovationPage', interior: 'interiorPage' }

for (const [screen, section] of Object.entries(STUDIO_PAGES)) {
  for (const lang of LANGS) {
    test(`${screen}: all 18 default palette names render in ${lang}`, async (t) => {
      const { page } = await open(t, screen, { language: lang })
      await expect(page.getByRole('heading', { level: 1, name: translations[lang][section].h1 })).toBeAttached({ timeout: 45000 })
      await expect(page.locator('html')).toHaveAttribute('dir', direction(lang))

      const surface = await paletteSurface(page)
      const own = paletteNames(lang)
      assert.equal(own.length, 18)
      for (const name of own) assert.ok(mentions(surface, name), `${lang} ${screen}: "${name}" is not rendered`)
      if (lang !== 'en') {
        for (const name of paletteNames('en')) assert.ok(!mentions(surface, name), `${lang} ${screen}: English "${name}" is still rendered`)
      }
    })
  }
}

test('studio palette: names follow a language change, and an admin-saved list is shown as typed', async (t) => {
  const { page } = await open(t, 'interior')
  await expect(page.getByRole('heading', { level: 1, name: translations.tr.interiorPage.h1 })).toBeAttached({ timeout: 45000 })
  for (const lang of ['de', 'ar']) {
    await page.click(`#set-${lang}`)
    await expect(page.locator('html')).toHaveAttribute('dir', direction(lang))
    await expect.poll(async () => mentions(await paletteSurface(page), translations[lang].studioPalette.materials.agedBrass)).toBe(true)
    const surface = await paletteSurface(page)
    for (const name of paletteNames(lang)) assert.ok(mentions(surface, name), `${lang}: "${name}"`)
    // "Beton" is concrete in both Turkish and German, so only names that differ can be gone.
    const turkishOnly = paletteNames('tr').filter((name) => !paletteNames(lang).includes(name))
    for (const name of turkishOnly) assert.ok(!mentions(surface, name), `${lang}: Turkish "${name}" is gone`)
  }

  // Only the materials were saved by an admin; the two finish lists were not.
  const saved = await open(t, 'renovation', {
    palettes: { renovation: { materials: [{ name: 'Özel Traverten', color: '#c8b8a0', image: '' }] } },
  })
  await expect(saved.page.getByRole('heading', { level: 1, name: translations.tr.renovationPage.h1 })).toBeAttached({ timeout: 45000 })
  await expect.poll(async () => mentions(await paletteSurface(saved.page), 'Özel Traverten')).toBe(true)
  const surface = await paletteSurface(saved.page)
  const tr = translations.tr.studioPalette
  for (const name of Object.values(tr.materials)) assert.ok(!mentions(surface, name), `default material "${name}" was replaced`)
  for (const name of [...Object.values(tr.wallFinishes), ...Object.values(tr.floorFinishes)]) assert.ok(mentions(surface, name), `default finish "${name}" is still translated`)
})

// ── Homepage reviews and renovation projects ──────────────────────────────
for (const lang of [...LANGS, 'es', 'zh', 'ja']) {
  test(`homepage: empty CMS links to the office on Maps without publishing examples in ${lang}`, async (t) => {
    const { page, calls } = await open(t, 'home', { language: lang })
    await expect(page.locator('.vk-home-hero h1')).toBeVisible({ timeout: 45000 })
    await expect(page.locator('html')).toHaveAttribute('dir', direction(lang))
    const reviews = page.locator('#reviews')
    await expect(reviews.getByRole('link')).toHaveAttribute('href', /^https:\/\/www\.google\.com\/maps\/search\/.*query_place_id=/)
    await expect(reviews.locator('.vk-feedback')).toHaveCount(0)
    assert.ok(!calls.some(({ path }) => ['/properties/sale', '/properties/rent'].includes(path)))
    const text = await bodyText(page)
    for (const item of [...translations[lang].testimonials.items, ...translations.en.testimonials.items]) {
      assert.ok(!text.includes(item.text), `${lang}: sample testimonial rendered`)
    }
    assert.equal(await page.title(), `${translations[lang].seo.home} | Varlı Kent`)
    assert.equal(await metaDescription(page), translations[lang].seoDescriptions.home)
  })
}

test('homepage: a reviews outage does not publish a cached quote', async t => {
  const { page } = await open(t, 'home', { replies: { reviews: 'abort' } })
  await expect(page.locator('#reviews a')).toHaveText(/Google Haritalar/)
  await expect(page.locator('#reviews blockquote')).toHaveCount(0)
})

test('homepage: two approved comments rotate in panel order, skipping hidden ones', async t => {
  const comments = [
    { _id: 'a', text: 'Approved one', name: 'A', rating: 4 },
    { _id: 'b', text: 'Hidden', name: 'B', visible: false },
    { _id: 'c', text: 'Approved two', name: 'C', rating: 5 },
  ]
  const { page } = await open(t, 'home', { replies: { reviews: { json: { success: true, reviews: comments } } } })
  const reviews = page.locator('#reviews')
  await expect(reviews.locator('.vk-position')).toHaveText('01 / 02')
  await expect(reviews.locator('blockquote')).toContainText('Approved one')
  await reviews.locator('[data-step="1"]').click()
  await expect(reviews.locator('blockquote')).toContainText('Approved two')
  await expect(reviews.getByRole('link')).toHaveCount(0)
})

test('renovation: clearing the portfolio removes its link and cards, publishing restores both', async t => {
  const { page } = await open(t, 'renovation')
  await expect(page.locator('.vi-actions a[href="#renovation-studio"]')).toHaveCount(1)
  await expect(page.locator('#renovation-portfolio')).toHaveCount(0)
  const saved = await open(t, 'renovation', { replies: { images: [
    { _id: 'r1', title: 'Real project', url: '/favicon.svg' },
    { _id: 'r2', title: 'Hidden work', url: '/favicon.svg', visible: false },
  ] } })
  await expect(saved.page.locator('.vi-actions a[href="#renovation-portfolio"]')).toHaveCount(1)
  await expect(saved.page.locator('#renovation-portfolio .vwg-name')).toHaveCount(1)
  await expect(saved.page.locator('#renovation-portfolio .vwg-name')).toContainText('Real project')
})

test('homepage: switching off testimonials hides both Maps and CMS cards', async t => {
  const { page } = await open(t, 'home', { pageContent: {
    success: true, fields: { heroHeading1: { type: 'text', tr: 'Gizli yorumlar' } }, sections: { testimonials: false },
  } })
  await expect(page.locator('.vk-home-hero h1')).toContainText('Gizli yorumlar')
  await expect(page.locator('#reviews')).toHaveCount(0)
})

// ── About page defaults ──────────────────────────────────────────────────
const aboutDefaults = (lang) => {
  const copy = translations[lang].aboutPage
  return [copy.heroLabel, copy.heroHeading, copy.heroSubtext, copy.missionLabel, copy.missionHeading,
    copy.missionParagraph1, copy.missionParagraph2]
}

for (const lang of LANGS) {
  test(`about: the built-in text shown when nothing is saved is in ${lang}`, async (t) => {
    const { page } = await open(t, 'about', { language: lang })
    const copy = translations[lang].aboutPage
    await expect(page.getByRole('heading', { level: 1, name: copy.heroHeading })).toBeAttached({ timeout: 45000 })
    await expect(page.locator('html')).toHaveAttribute('dir', direction(lang))

    const text = await bodyText(page)
    await expect(page.locator('a[href="/team"]')).toContainText(translations[lang].nav.team)
    await expect(page.locator('a[href="/contact"]')).toHaveText(translations[lang].nav.contact)
    await expect(page.getByRole('heading', { name: copy.teamHeading })).toHaveCount(0)
    for (const demo of ['Selin Kaya', 'Mert Demir', 'Lina Öztürk', '500+', ...copy.stats, ...copy.teamRoles]) {
      await expect(page.getByText(demo, { exact: true })).toHaveCount(0)
    }
    for (const string of aboutDefaults(lang)) assert.ok(text.includes(string), `${lang}: "${string}" is not rendered`)
    if (lang !== 'en') {
      // Some place names (Istanbul · Beylikdüzü in German) are identical.
      const local = aboutDefaults(lang)
      for (const string of aboutDefaults('en').filter((item, i) => item !== local[i])) assert.ok(!text.includes(string), `${lang}: English "${string}" is still rendered`)
    }
    assert.equal(await page.title(), `${translations[lang].seo.about} | Varlı Kent`)
  })
}

test('about: edited text remains, the team uses its own page and saved statistics appear only on the homepage', async (t) => {
  const saved = {
    heroHeading: { sourceLang: 'tr', tr: 'Kayıtlı Başlık', en: 'Saved Heading' },
    stats: [{ value: '7', label: { sourceLang: 'tr', tr: 'Kayıtlı İstatistik', en: 'Saved Stat' } },
      { value: '500+', label: 'Properties Listed' }],
    team: [{ name: 'Selin Kaya', role: 'Senior Agent', avatar: '' },
      { name: 'Fixture Member', role: { sourceLang: 'tr', tr: 'Tasarımcı', en: 'Designer' } }],
  }
  const { page } = await open(t, 'about', { replies: { about: saved } })
  await expect(page.getByRole('heading', { level: 1, name: 'Kayıtlı Başlık' })).toBeAttached({ timeout: 45000 })
  const text = await bodyText(page)
  const tr = translations.tr.aboutPage
  assert.ok(!text.includes('Kayıtlı İstatistik'))
  await expect(page.getByText('7', { exact: true })).toHaveCount(0)
  await expect(page.locator('.vk-company-intro ~ section').first()).toHaveClass('vk-company-values')
  assert.doesNotMatch(text, /Fixture Member|Tasarımcı/)
  await expect(page.locator('a[href="/team"]')).toContainText(translations.tr.nav.team)
  assert.doesNotMatch(text, /Selin Kaya|500\+|Properties Listed/)
  await expect(page.getByRole('heading', { name: tr.teamHeading })).toHaveCount(0)
  assert.ok(!text.includes(tr.heroHeading) && !text.includes(tr.stats[0]), 'the saved fields replaced their defaults')
  assert.ok(text.includes(tr.missionHeading) && text.includes(tr.missionParagraph1), 'fields the record lacks keep their translated default')
  await page.click('#set-en')
  await expect(page.getByRole('heading', { name: 'Saved Heading' })).toBeAttached()
  await expect(page.getByText('Saved Stat', { exact: true })).toHaveCount(0)
  await expect(page.getByText('Designer', { exact: true })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: translations.en.aboutPage.teamHeading })).toHaveCount(0)
  await expect(page.locator('a[href="/team"]')).toContainText(translations.en.nav.team)
  await expect(page.getByText('Selin Kaya', { exact: true })).toHaveCount(0)

  const { page: home } = await open(t, 'home', { replies: { about: saved } })
  await expect(home.locator('.vk-metrics dt')).toHaveText(['Kayıtlı İstatistik'])
  await expect(home.locator('.vk-metrics dd')).toHaveText('7')
  await home.click('#set-en')
  await expect(home.locator('.vk-metrics dt')).toHaveText(['Saved Stat'])
})

// ── CMS Phase B: translation state never reaches, or changes, a public page ─
// The public API strips `meta`. This renders the homepage twice from the same
// hero content — once as the API sends it, once with `meta` left in, as if that
// stripping had failed — and requires the two to be indistinguishable.
const HERO_CONTENT = {
  heroLabel: { type: 'text', sourceLang: 'en', en: 'Istanbul Studio', tr: 'İstanbul Stüdyosu', ar: 'استوديو إسطنبول' },
  // German is a stale translation, Russian failed: neither state may show.
  heroCtaPrimary: { type: 'text', sourceLang: 'en', en: 'Discover Our Services', tr: 'Fiyat teklifi alın', de: 'Projekt anfragen' },
}
const HERO_META = {
  heroLabel: { sourceHash: 'a'.repeat(64), langs: { tr: { from: 'a'.repeat(64), by: 'machine', at: '2026-10-08T12:30:00.000Z' }, ar: { from: 'a'.repeat(64), by: 'machine', at: '2026-10-08T12:30:00.000Z' } } },
  heroCtaPrimary: { sourceHash: 'c'.repeat(64), langs: { tr: { from: 'c'.repeat(64), by: 'machine', at: '2026-10-08T12:30:00.000Z' }, de: { from: 'b'.repeat(64), by: 'machine', at: '2026-10-01T10:00:00.000Z', error: 'timeout', errorAt: '2026-10-08T12:30:00.000Z' }, ru: { error: 'quota', errorAt: '2026-10-08T12:30:00.000Z' } } },
}
const heroWithMeta = Object.fromEntries(Object.entries(HERO_CONTENT).map(([key, field]) => [key, { ...field, meta: HERO_META[key] }]))

for (const lang of LANGS) {
  test(`homepage hero renders the same with or without translation state in ${lang}`, async (t) => {
    const expected = {
      label: HERO_CONTENT.heroLabel[lang] || 'İstanbul · Beylikdüzü',
      button: HERO_CONTENT.heroCtaPrimary[lang] || translations[lang].constructionPage.ctaPrimary,
    }
    const rendered = []
    for (const fields of [HERO_CONTENT, heroWithMeta]) {
      const { page } = await open(t, 'home', { language: lang, pageContent: { success: true, fields, sections: {} } })
      // The fallback location may already be visible while the CMS request is pending.
      await expect.poll(async () => {
        const text = await bodyText(page)
        return text.includes(expected.label) && text.includes(expected.button)
      }, { timeout: 60000 }).toBe(true)
      const text = await bodyText(page)
      assert.ok(text.includes(expected.button), `${lang}: the hero button reads "${expected.button}"`)
      for (const leaked of ['a'.repeat(64), 'b'.repeat(64), 'sourceHash', 'errorAt', '[object Object]']) {
        assert.equal(text.includes(leaked), false, `${lang}: "${leaked}" is on the page`)
      }
      await expect(page.locator('html')).toHaveAttribute('dir', direction(lang))
      rendered.push({ label: text.includes(expected.label), button: text.includes(expected.button), title: await page.title() })
    }
    assert.deepEqual(rendered[1], rendered[0], 'the page is the same either way')
  })
}

test('interior swatches update in place even with a matching gallery and rapid picker changes', async t => {
  const images = ['warm', 'coastal', ''].map((style, i) => ({ _id: String(i), style, url: '/favicon.svg' }))
  const { page } = await open(t, 'interior', { replies: { images } })
  const rail = page.locator('.vwg-rail')
  await expect(rail.locator('.vwg-card')).toHaveCount(3, { timeout: 45000 })
  // Choosing a style with no tagged work should preserve the gallery and its position.
  const original = await rail.elementHandle()
  await page.locator('[data-vi-style=japandi]').click()
  await expect(page.locator('[data-vi-style=japandi]')).toHaveAttribute('aria-pressed', 'true')
  assert.equal(await original.evaluate(node => node.isConnected), true)
  await page.locator('[data-vi-style=warm]').click()
  await expect(rail.locator('.vwg-card')).toHaveCount(2)
  const wall = page.locator('[data-finish=wall]')
  const wallPath = page.locator('[data-vki-wall]')
  await wall.locator('button').first().click()
  await expect(wallPath).toHaveCSS('fill', 'rgb(245, 240, 232)')
  assert.equal(await wallPath.evaluate(el => el.getAnimations().length), 0)
  await wall.locator('input[type=color]').evaluate(input => {
    for (const color of ['#112233', '#445566', '#776655']) {
      input.value = color
      input.dispatchEvent(new Event('input', { bubbles: true }))
    }
  })
  await expect(wallPath).toHaveAttribute('fill', '#776655')
  await page.locator('[data-finish=floor] input[type=text]').fill('ABCDEF')
  await expect(page.locator('[data-vki-floor]')).toHaveAttribute('fill', '#ABCDEF')
  await page.locator('[data-vi-request]').click()
  const draft = await page.locator('.vk-home-quote textarea').inputValue()
  assert.ok(draft.includes(translations.tr.interiorPage.styles.warm.label))
  assert.ok(draft.includes('#ABCDEF') && draft.includes('#776655'))
  await page.locator('.vq-close').click()
  await page.locator('[data-vi-reset]').click()
  await expect(wallPath).toHaveAttribute('fill', '#e8ddd0')
  await expect(wall.locator('input[type=color]')).toHaveValue('#e8ddd0')
})

test('renovation keeps upper and base cabinets independent through custom colour, language, quote and reset', async t => {
  const materials = [{ name: 'Duman', color: '#474747' }, { name: 'Buz', color: '#cee8ea' }]
  const { page } = await open(t, 'renovation', { palettes: { renovation: { materials } } })
  const upper = page.locator('[data-vr-choice=upper]')
  const base = page.locator('[data-vr-choice=material]')
  const upperPath = page.locator('.vr-result [data-vr-fill=upper]').first()
  const basePath = page.locator('.vr-result [data-vr-fill=material]').first()
  await expect(upper.locator('button')).toHaveCount(2, { timeout: 45000 })
  await expect(base.locator('button')).toHaveCount(2)
  await page.locator('.vr-slider input').fill('95')
  await upper.getByTitle('Buz').click()
  await expect(page.locator('.vr-slider input')).toHaveValue('50')
  await expect(upperPath).toHaveAttribute('fill', '#cee8ea')
  await expect(basePath).toHaveAttribute('fill', '#474747')
  await upper.locator('input[type=text]').fill('44AA88')
  await base.getByTitle('Buz').click()
  await expect(upperPath).toHaveAttribute('fill', '#44AA88')
  await expect(basePath).toHaveAttribute('fill', '#cee8ea')
  await page.locator('[data-vr-request]').click()
  const draft = await page.locator('.vk-home-quote textarea').inputValue()
  assert.ok(draft.includes('Üst dolaplar · #44AA88'))
  assert.ok(draft.includes('Alt dolaplar · Buz'))
  await page.locator('.vq-close').click()
  await page.locator('#set-ar').click()
  await page.setViewportSize({ width: 320, height: 680 })
  await expect(upper.locator('legend')).toContainText('الخزائن العلوية')
  await expect(upperPath).toHaveAttribute('fill', '#44AA88')
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true)
  await page.locator('[data-vr-reset]').click()
  await expect(upperPath).toHaveAttribute('fill', '#474747')
  await expect(basePath).toHaveAttribute('fill', '#474747')
})

test('construction assembles the selected stage, reverses cleanly and respects reduced motion', async t => {
  const { page } = await open(t, 'construction')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const svg = page.locator('.vc-diagram svg')
  await expect(svg).toBeVisible({ timeout: 45000 })
  const change = step => svg.evaluate(async (drawing, stage) => {
    document.querySelector('[data-vc-step="' + stage + '"]').click()
    await Promise.resolve()
    const motion = drawing.getAnimations({ subtree: true })
    const pieces = motion.filter(a => a.transitionProperty === 'transform')
    const result = pieces.map(a => ({
      stage: Number(a.effect.target.dataset.vcFrom),
      end: a.effect.getComputedTiming().endTime,
    }))
    for (const animation of motion) animation.finish()
    return result
  }, step)
  for (const step of [4, 3]) {
    const moving = await change(step)
    assert.ok(moving.length > 1 && moving.every(p => p.stage === 4 && p.end <= 400))
    await expect(page.locator('.vc-controls input')).toHaveValue(String(step))
    await expect(page.locator('[data-vc-caption="' + step + '"]')).toBeVisible()
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.deepEqual(await change(7), [])
  await expect(svg.locator('[data-vc-from="7"]').last()).toBeVisible()
  await page.locator('.vc-controls input').fill('0')
  await expect(svg.locator('[data-vc-from="7"]').last()).toBeHidden()
  await expect(page.locator('[data-vc-step="0"]')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.vc-webgl canvas')).toHaveCount(0)
})

for (const screen of ['interior', 'renovation']) {
  test(`${screen}: four rooms keep separate colours and quote only the active room`, async t => {
    const { page, calls } = await open(t, screen)
    const interior = screen === 'interior'
    const field = interior ? 'data-finish' : 'data-vr-choice'
    const action = interior ? 'data-vi' : 'data-vr'
    const scene = page.locator(interior ? '.vi-studio figure' : '.vr-result')
    const surface = key => scene.locator(`[data-vr-fill="${key}"]`).first()
    const input = key => page.locator(`[${field}="${key}"] input[type=text]`)
    const button = room => page.locator(`button[data-room="${room}"]`)
    const initial = interior ? 'living' : 'kitchen'
    await expect(button(initial)).toHaveAttribute('aria-pressed', 'true', { timeout: 45000 })

    const extras = { living: ['sofa', 'rug'], kitchen: ['upper', 'material'], bathroom: ['vanity', 'tiles'], bedroom: ['headboard', 'bedding'] }
    for (const [room, specific] of Object.entries(extras)) {
      await button(room).click()
      await expect(button(room)).toHaveAttribute('aria-pressed', 'true')
      const keys = ['wall', 'floor', 'ceiling', ...specific]
      const rendered = await page.locator(`[${field}]`).evaluateAll((nodes, attr) => nodes.map(n => n.getAttribute(attr)), field)
      assert.deepEqual(rendered.sort(), keys.sort())
      for (const key of specific) await expect(surface(key)).toBeAttached()
      if (room === 'bathroom') {
        await input('wall').fill('AA8899')
        await expect(surface('wall')).toHaveAttribute('fill', '#AA8899')
      }
    }

    await expect(surface('wall')).not.toHaveAttribute('fill', '#AA8899')
    const colours = { wall: '#126744', floor: '#674321', ceiling: '#BBCCDD', headboard: '#661133', bedding: '#228855' }
    for (const [key, colour] of Object.entries(colours)) await input(key).fill(colour)
    await button('bathroom').click()
    await expect(surface('wall')).toHaveAttribute('fill', '#AA8899')
    await button('bedroom').click()
    if (interior) {
      await page.locator('#set-ar').click()
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    }
    for (const [key, colour] of Object.entries(colours)) await expect(surface(key)).toHaveAttribute('fill', colour)
    const roomName = (await button('bedroom').textContent()).trim()
    await page.locator(`[${action}-request]`).click()
    const draft = await page.locator('.vk-home-quote textarea').inputValue()
    assert.ok(roomName && draft.includes(roomName))
    for (const colour of Object.values(colours)) assert.ok(draft.includes(colour), colour)
    assert.ok(!draft.includes('#AA8899'))
    await page.locator('.vq-close').click()
    await page.locator(`[${action}-reset]`).click()
    for (const [key, colour] of Object.entries(colours)) await expect(surface(key)).not.toHaveAttribute('fill', colour)
    await button('bathroom').click()
    await expect(surface('wall')).toHaveAttribute('fill', '#AA8899')
    assert.equal(calls.some(call => call.path === '/contact' && call.method === 'POST'), false)
  })
}
