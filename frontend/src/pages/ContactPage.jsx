import { contactOptions, deliveryUncertain, deliveryNotice } from '../lib/contactDelivery.js'
import BusinessIdentity from '../components/BusinessIdentity'
import { Link, useSearchParams } from 'react-router-dom'
import { enquiryCopy, initialInterest } from '../lib/enquiry'
import { useEffect, useRef, useState } from 'react'
import { motion as Motion, useReducedMotion } from 'framer-motion'
import { toast } from 'react-toastify'
import api from '../lib/api'
import { homeContacts } from '../lib/homeShowcase.js'
import { useSiteSettings } from '../contexts/SiteSettingsContext'
import { useLanguage } from '../contexts/LanguageContext'
import useSeo from '../lib/useSeo'
import usePageContent from '../lib/usePageContent'
import useContactInterests from '../lib/useContactInterests'
import { contactInterestLabel, findContactInterest } from '../lib/contactInterests.js'
import { C } from '../contexts/ThemeContext'
import './companyPages.css'

const fadeUp = (delay = 0) => ({
  hidden: { opacity: 0, y: 32 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay } },
})
const fromLeft = { hidden: { opacity: 0, x: -48 }, show: { opacity: 1, x: 0, transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] } } }
const fromRight = { hidden: { opacity: 0, x: 48 }, show: { opacity: 1, x: 0, transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] } } }
const vp = { once: true, margin: '-60px' }

// The interest options come from GET /api/contact/interests — admin-managed
// ContactInterest records (Admin → Page Content → Contact), which the mobile
// app reads too. An option's VALUE is the entry's legacy `value` ('Interior Design'),
// which POST /api/contact validates; its visible TEXT is that same entry's label
// for the current language. Value and label travel together in one object, so
// no label can attach to the wrong value.
//
// useContactInterests renders the bundled copy immediately and swaps in the
// server's list when it arrives, so the form never waits on the network.

const ContactPage = () => {
  const [search] = useSearchParams()
  const requested = search.get('interest')
  return <ContactContent key={requested} requested={requested} />
}

function ContactContent({ requested }) {
  const { t, language } = useLanguage()
  const c = t.contactPage || {}
  const reduceMotion = useReducedMotion()
  const initial = reduceMotion ? false : 'hidden'

  // Contact has no toggleable sections. CMS overrides display copy only —
  // the interest vocabulary is the backend contract, not CMS content.
  const { get: cms } = usePageContent('contact')
  const interests = useContactInterests()
  const copy = enquiryCopy[language] || enquiryCopy.en
  const isQuote = Boolean(requested)
  const preferred = initialInterest(interests, requested)
  const emptyForm = { name: '', email: '', phone: '', interestType: preferred, message: '' }
  useSeo({
    title: t.seo.contact,
    description: t.seoDescriptions.contact,
    language,
    path: '/contact',
  })
  const { settings } = useSiteSettings()
  const { phone, tel, wa, email, address, map, hours } = homeContacts(settings)
  const schedule = [
    [c.weekdays, hours.weekdays],
    [c.saturday, hours.saturday],
    [c.sunday, hours.sunday],
  ]

  const [form, setForm] = useState(emptyForm)
  const choseInterest = useRef(false)
  const selection = findContactInterest(interests, form.interestType)
  const topic = selection?.id === 'general' ? '' : contactInterestLabel(selection, language)
  const whatsappText = language === 'tr'
    ? `Merhaba,${topic ? ' ' + topic + ' hakkında' : ''} ${isQuote ? 'teklif' : 'bilgi'} almak istiyorum.`
    : [topic, isQuote ? copy.message : c.heading].filter(Boolean).join(' — ')

  // An admin-defined URL topic may only appear after the live list arrives.
  // Keep a visitor's choice whenever it is still an active option.
  useEffect(() => {
    const available = interests.some((interest) => interest.value === form.interestType)
    if (form.interestType !== preferred && (!available || !choseInterest.current)) {
      setForm((p) => ({ ...p, interestType: preferred }))
    }
  }, [interests, form.interestType, preferred])
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    if (name === 'interestType') choseInterest.current = true
    setForm(p => ({ ...p, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selection || loading) return
    const payload = { interestType: selection.value }
    for (const name of ['name', 'email', 'phone', 'message']) {
      payload[name] = form[name].trim()
      if (!payload[name]) {
        const field = e.currentTarget.elements.namedItem(name)
        field.value = ''
        setForm(previous => ({ ...previous, [name]: '' }))
        field.reportValidity()
        return
      }
    }
    setLoading(true)
    try {
      const { data: result } = await api.post('/contact', payload, contactOptions)
      if (result?.success !== true) throw new Error()
      setSubmitted(true)
      toast.success(c.messageSent)
    } catch (error) {
      toast.error(deliveryUncertain(error) ? deliveryNotice(language) : c.messageFailed)
    } finally {
      setLoading(false)
    }
  }

  const inputCls = 'w-full rounded-xl border border-white/10 bg-white/5 px-5 py-3.5 text-base md:text-sm text-white placeholder-white/55 focus:outline-none focus:ring-1 focus:ring-[#4b6741] focus:border-[#4b6741] transition-colors'
  const selectCls = inputCls + ' [&>option]:bg-[#1E1E1C] [&>option]:text-white'

  // Keep the active service in the draft. Never include private form fields.
  const whatsappLink = wa && <a
    href={`${wa}?text=${encodeURIComponent(whatsappText)}`}
    target="_blank" rel="noreferrer"
    className={isQuote
       ? 'inline-flex min-h-11 max-w-full items-center justify-center gap-2 rounded-full border border-white/20 px-5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90'
       : 'flex w-full items-center justify-center gap-3 rounded-2xl py-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer'}
    style={{ backgroundColor: '#176443' }}
  >
    <svg aria-hidden="true" className="h-5 w-5 shrink-0" fill="currentColor" viewBox="0 0 24 24">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
      <path d="M12 0C5.373 0 0 5.373 0 12c0 2.124.553 4.12 1.523 5.851L.057 23.535a.75.75 0 00.937.93l5.815-1.484A11.946 11.946 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.698 9.698 0 01-4.964-1.364l-.356-.213-3.694.943.975-3.605-.232-.371A9.705 9.705 0 012.25 12C2.25 6.615 6.615 2.25 12 2.25S21.75 6.615 21.75 12 17.385 21.75 12 21.75z"/>
    </svg>
    {c.whatsappBtn || 'Chat on WhatsApp'}
  </a>

  return (
    <div className="vk-company vk-contact-page min-h-screen" style={{ backgroundColor: C.charcoal, color: '#f5f0e8' }}>

      {/* Header — DARK + green glow */}
      <div className="vk-company-intro relative overflow-hidden" data-quote={isQuote || undefined} style={{ backgroundColor: C.charcoal }}>
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse 90% 55% at 50% 0%, rgba(var(--vk-green-rgb), 0.22) 0%, transparent 65%)' }} />
        <div className="relative z-10 mx-auto max-w-7xl px-6 text-center">
        <Motion.p initial={initial} animate="show" variants={fadeUp(0)}
          style={{ color: C.gold }} className="vk-company-label">
          {cms('heroLabel', c.label || 'Get in Touch')}
        </Motion.p>
        <Motion.h1 initial={initial} animate="show" variants={fadeUp(0.07)}>
          {isQuote ? t.constructionPage.ctaPrimary : cms('heroHeading', c.heading || 'Contact VarliKent')}
        </Motion.h1>
        <Motion.p initial={initial} animate="show" variants={fadeUp(0.14)} className="vk-company-lede">
          {isQuote ? copy.hint : cms('heroSubtitle', c.subtitle)}
        </Motion.p>
        <div className={isQuote && wa ? 'mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-1' : undefined}>
          {isQuote && whatsappLink}
          <a className="vk-contact-jump" style={isQuote && wa ? { marginTop: 0 } : undefined}
            href={isQuote ? '#contact-office' : '#contact-form'}>
            {isQuote ? cms('officeLocationLabel', c.officeLocation) : c.formHeading} <span aria-hidden="true">↓</span>
          </a>
        </div>
        </div>
      </div>

      <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, var(--vk-gold) 25%, var(--vk-gold) 75%, transparent)', opacity: 0.5 }} />

      {/* Contact content */}
      <div className="vk-company-wrap">
        <div className="vk-contact-grid">

          {/* Left — contact info */}
          <Motion.div id="contact-office" tabIndex={-1} initial={initial} whileInView="show" viewport={vp} variants={fromLeft} className="vk-contact-office">

            {/* Address */}
            {address && <div className="rounded-2xl p-6" style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="flex items-start gap-4">
                <span className="mt-0.5 shrink-0" style={{ color: C.accent }}>
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </span>
                <div>
                  <p className="text-xs uppercase tracking-widest text-slate-400 mb-1">{cms('officeLocationLabel', c.officeLocation || 'Main Branch')}</p>
                  <p className="text-white text-sm leading-relaxed">{address}</p>
                  {map && <a href={map} target="_blank" rel="noreferrer"
                    className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-sm text-[#C9A35A] hover:underline transition-colors cursor-pointer">
                    {c.viewOnMaps}
                    <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                  </a>}
                </div>
              </div>
            </div>}

            {/* Email */}
            <div className="rounded-2xl p-6" style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="flex items-start gap-4">
                <span className="mt-0.5 shrink-0" style={{ color: C.accent }}>
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </span>
                <div>
                  <p className="text-xs uppercase tracking-widest text-slate-400 mb-1">{c.emailLabel || 'Email'}</p>
                  <a dir="ltr" href={`mailto:${email}`} className="text-white text-sm hover:text-[#C9A35A] transition-colors">{email}</a>
                </div>
              </div>
            </div>

            {/* Phone */}
            {phone && <div className="rounded-2xl p-6" style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="flex items-start gap-4">
                <span className="mt-0.5 shrink-0" style={{ color: C.accent }}>
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </span>
                <div>
                  <p className="text-xs uppercase tracking-widest text-slate-400 mb-1">{c.phoneLabel || 'Phone'}</p>
                  <a dir="ltr" href={tel} className="text-white text-sm hover:text-[#C9A35A] transition-colors">{phone}</a>
                </div>
              </div>
            </div>}

            {!isQuote && whatsappLink}

            {/* Hours */}
            <div className="rounded-2xl p-6" style={{ backgroundColor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <p className="text-xs uppercase tracking-widest text-slate-400 mb-3">{c.officeHours}</p>
              <dl className="space-y-2 text-sm">
                {schedule.map(([day, time]) => (
                  <div key={day} className="flex flex-wrap justify-between gap-x-3 gap-y-1">
                    <dt className="text-slate-400">{day}</dt>
                    <dd className="text-white tabular-nums" dir={time ? 'ltr' : 'auto'}>{time || c.closed}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <BusinessIdentity compact />
          </Motion.div>

          {/* Right — form */}
          <Motion.div id="contact-form" tabIndex={-1} initial={initial} whileInView="show" viewport={vp} variants={fromRight} className={isQuote ? 'vk-contact-form vk-contact-first' : 'vk-contact-form'}>
            {submitted ? (
              <div role="status" className="rounded-2xl p-6 sm:p-12 text-center" style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(75,103,65,0.3)' }}>
                <svg className="mx-auto h-16 w-16" style={{ color: C.accent }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h2 style={{ fontFamily: 'Cinzel, serif', fontSize: '1.6rem', color: '#f5f0e8' }} className="mt-5 mb-3">{cms('successHeading', c.successHeading || 'Message Sent')}</h2>
                <p className="text-slate-400 text-sm leading-relaxed">{cms('successBody', c.successBody)}</p>
                <button
                  onClick={() => { choseInterest.current = false; setSubmitted(false); setForm(emptyForm) }}
                  className="mt-8 rounded-full px-8 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90 cursor-pointer"
                  style={{ backgroundColor: C.accent }}
                >
                  {c.sendAnother || 'Send Another Message'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} aria-busy={loading} aria-label={c.formHeading} className="rounded-2xl p-5 sm:p-8 space-y-5" style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div>
                  <label className="block mb-2 text-xs font-semibold uppercase tracking-widest text-slate-400" htmlFor="interestType">{cms('interestLabel', c.interestLabel || 'I am interested in')}</label>
                  <select id="interestType" name="interestType" value={form.interestType} onChange={handleChange} className={selectCls} disabled={loading}>
                    {interests.map((interest) => (
                      <option key={interest.id} value={interest.value}>{contactInterestLabel(interest, language)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block mb-2 text-xs font-semibold uppercase tracking-widest text-slate-400" htmlFor="name">{c.nameLabel}</label>
                  <input id="name" autoComplete="name" name="name" type="text" value={form.name} onChange={handleChange} disabled={loading}
                    placeholder={c.namePlaceholder || 'Your full name'} className={inputCls} required />
                </div>
                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="block mb-2 text-xs font-semibold uppercase tracking-widest text-slate-400" htmlFor="email">{c.emailLabel || 'Email'}</label>
                    <input id="email" autoComplete="email" dir="ltr" name="email" type="email" value={form.email} onChange={handleChange} disabled={loading}
                      placeholder={c.emailPlaceholder} className={inputCls} required />
                  </div>
                  <div>
                    <label className="block mb-2 text-xs font-semibold uppercase tracking-widest text-slate-400" htmlFor="phone">{c.phoneLabel || 'Phone'}</label>
                    <input id="phone" autoComplete="tel" dir="ltr" name="phone" type="tel" pattern=".*\p{Nd}.*" value={form.phone} onChange={handleChange} disabled={loading}
                      placeholder="+90 5xx xxx xxxx" className={inputCls} required />
                  </div>
                </div>
                <div>
                  <label className="block mb-2 text-xs font-semibold uppercase tracking-widest text-slate-400" htmlFor="message">{c.messageLabel}</label>
                  <textarea id="message" name="message" rows={isQuote ? 4 : 6} value={form.message} onChange={handleChange} disabled={loading}
                    placeholder={isQuote ? copy.hint : c.messagePlaceholder} className={inputCls} required />
                </div>
                <div className="vk-contact-note">
                  <p>{c.responseNotice}</p>
                  <Link to="/privacy?section=kvkk" target="_blank" rel="noopener noreferrer">{t.documents[1].title}</Link>
                </div>
                <button
                  type="submit"
                  disabled={loading || !selection}
                  className="w-full rounded-full py-4 text-xs font-semibold uppercase tracking-wider text-white transition disabled:opacity-50 cursor-pointer hover:opacity-90"
                  style={{ backgroundColor: loading ? C.deepGreen : C.accent }}
                >
                  {loading ? (c.sending || 'Sending...') : cms('sendBtn', c.sendBtn || 'Send Message')}
                </button>
              </form>
            )}
          </Motion.div>
        </div>
      </div>
    </div>
  )
}

export default ContactPage
