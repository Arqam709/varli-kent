import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import DataNotice from '../components/DataNotice'
import { useLanguage } from '../contexts/LanguageContext'
import { renewalCopy } from '../lib/renewalCopy.js'
import { serviceMeta } from '../lib/serviceMeta.js'
import useSeo from '../lib/useSeo'
import HomeQuote from './HomeQuote'
import './interiorDesign.css'
import './renewal.css'

const slug = 'kentsel-donusum-kat-karsiligi'
const portfolios = [
  ['/architecture#architecture-portfolio', '/images/architectureHero.webp'],
  ['/interior-design#interior-portfolio', '/images/interiorHero.webp'],
]

// Local suggestions only. An owner can always type another address, including
// a cadastral neighbourhood that differs from the postal address.
const neighborhoods = {
  Beylikdüzü: [
    'Gürpınar', 'Adnan Kahveci', 'Barış', 'Büyükşehir', 'Cumhuriyet',
    'Dereağzı', 'Kavaklı', 'Marmara', 'Sahil', 'Yakuplu',
  ],
  Büyükçekmece: [
    '19 Mayıs', 'Ahmediye', 'Alkent 2000', 'Atatürk', 'Bahçelievler',
    'Celaliye', 'Cumhuriyet', 'Çakmaklı', 'Dizdariye', 'Ekinoba', 'Fatih',
    'Güzelce', 'Hürriyet', 'Kamiloba', 'Karaağaç', 'Kumburgaz', 'Mimaroba',
    'Mimarsinan', 'Muratçeşme', 'Pınartepe', 'Sinanoba', 'Türkoba', 'Ulus', 'Yenimahalle',
  ],
}
const districts = Object.keys(neighborhoods)
const locationKey = name => name.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i')

function SiteRequest({ copy }) {
  const { key, state, search } = useLocation()
  const request = useRef(null)
  // The same canonical page accepts separate links for owners of vacant land
  // and owners of an existing building. Users can always switch in the form.
  const topic = new URLSearchParams(search).get('konu')
  const initialIntent = topic === 'kat-karsiligi' ? 'land' : 'urban'
  const [intent, setIntent] = useState(initialIntent)
  // Chat handoff carries the selected project type only. Reusing the form
  // preserves any location fields the visitor has already entered.
  useEffect(() => {
    const fromChat = state?.parcelIntent === 'land' || state?.parcelIntent === 'urban'
    if (!fromChat && topic !== 'kat-karsiligi' && topic !== 'kentsel-donusum') return
    const frame = requestAnimationFrame(() => {
      setIntent(fromChat ? state.parcelIntent : initialIntent)
      if (!fromChat) return
      const button = request.current?.querySelector('[data-intent="' + state.parcelIntent + '"]')
      button?.focus({ preventScroll: true })
      button?.scrollIntoView({ block: 'center', behavior: 'instant' })
    })
    return () => cancelAnimationFrame(frame)
  }, [key, state, topic, initialIntent])
  const [place, setPlace] = useState({ province: 'İstanbul', district: '', neighborhood: '' })
  const [draft, setDraft] = useState('')
  const local = locationKey(place.province) === 'istanbul'
  const chosen = local && districts.find(name => locationKey(name) === locationKey(place.district))
  const choices = {
    province: ['İstanbul'],
    district: local ? districts : [],
    neighborhood: chosen ? neighborhoods[chosen] : [],
  }
  const urban = intent === 'urban'
  const extra = urban ? 'units' : 'area'

  function updatePlace({ name, value }) {
    const next = { ...place, [name]: value }
    if (locationKey(place[name]) !== locationKey(value)) {
      if (name === 'province') next.district = ''
      if (name !== 'neighborhood') next.neighborhood = ''
    }
    setPlace(next)
  }

  function continueToContact(event) {
    event.preventDefault()
    const lines = [copy.messages[urban ? 0 : 1]]
    for (const [key, value] of new FormData(event.currentTarget)) {
      if (value.trim()) lines.push(copy.fields[key] + ': ' + value.trim())
    }
    setDraft(lines.join('\n'))
  }

  return (
    <>
      <form ref={request} className="vku-form" onSubmit={continueToContact} autoComplete="off" aria-labelledby="vku-title">
        <h2 id="vku-title">{copy.formTitle}</h2>
        <div className="vku-intents" role="group" aria-labelledby="vku-title">
          {['urban', 'land'].map((kind, i) => (
            <button key={kind} type="button" data-intent={kind} aria-pressed={intent === kind}
              onClick={() => setIntent(kind)}>
              <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="1.6"
                strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden="true">
                <path d={i === 0
                  ? 'M2 21h20M5 21V3h10v18m0-13h5v13M8.5 7h3m-3 4h3m-3 4h3M10 21v-3'
                  : 'm2 13 8-8 12 5-8 9-12-6Zm0 3 12 6 8-9M7 8l12 6M8 16l8-8'} />
              </svg>
              {copy.intents[i]}
            </button>
          ))}
        </div>
        <p id="vku-hint">{copy.hint}</p>
        <div className="vku-fields">
          {Object.entries(choices).map(([key, values]) => (
            <label key={key}>
              {copy.fields[key]}
              <input name={key} required pattern=".*\S.*" dir="auto" maxLength={80} aria-describedby="vku-hint"
                value={place[key]} onChange={event => updatePlace(event.target)}
                list={values.length ? 'vku-' + key : undefined} />
              {values.length > 0 && (
                <datalist id={'vku-' + key}>
                  {values.map(name => <option key={name} value={name} />)}
                </datalist>
              )}
            </label>
          ))}
          {['block', 'parcel', extra].map(key => (
            <label key={key}>
              {copy.fields[key]}
              <input name={key} dir="auto" maxLength={18} inputMode={key === 'area' ? 'decimal' : 'numeric'}
                pattern={key === 'area' ? '[0-9]+([.,][0-9]+)?' : '[0-9]+'} />
            </label>
          ))}
        </div>
        <DataNotice purpose="renewal" />
        <button type="submit" className="vi-button vi-primary" aria-haspopup="dialog">
          {copy.next}
        </button>
      </form>
      {draft && <HomeQuote requested="renewal" renewalMessage={draft} onClose={() => setDraft('')} />}
    </>
  )
}

export default function RenewalPage() {
  const { language } = useLanguage()
  const copy = renewalCopy(language)
  useSeo({
    title: copy.title,
    description: copy.description,
    path: '/kentsel-donusum-kat-karsiligi',
    language,
    ...serviceMeta(slug, copy.h1, copy.intro),
  })

  return (
    <div className="vk-service-page vi-page vku-page" lang={language}>
      <section className="vk-service-hero vi-hero">
        <img className="vi-hero-photo" src="/images/renewal.webp" alt="" width="1080" height="720" fetchPriority="high" />
        <div className="vi-wrap">
          <div className="vi-intro">
            <p className="vi-label">Beylikdüzü · Büyükçekmece</p>
            <h1>{copy.h1}</h1>
            <p className="vi-subtitle">{copy.intro}</p>
            <div className="vi-actions">
              <a href="#renewal-form" className="vi-button vi-primary">
                {copy.cta}<span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="renewal-form" className="vi-band" aria-labelledby="vku-title">
        <div className="vi-wrap vku-content">
          <SiteRequest copy={copy} />
          <div className="vku-process">
            <h2>{copy.processTitle}</h2>
            <ol>
              {copy.steps.map(([title, body], i) => (
                <li key={i}>
                  <span aria-hidden="true">0{i + 1}</span>
                  <div><h3>{title}</h3><p>{body}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="vi-band vku-portfolio" aria-labelledby="vku-portfolio-title">
        <div className="vi-wrap">
          <h2 id="vku-portfolio-title">{copy.portfolioTitle}</h2>
          <div className="vku-cards">
            {portfolios.map(([to, src], i) => (
              <Link key={to} to={to}>
                <img src={src} alt="" loading="lazy" decoding="async" />
                <span>{copy.portfolios[i]}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
