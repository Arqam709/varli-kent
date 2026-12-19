import { contactOptions, deliveryUncertain, deliveryNotice } from '../lib/contactDelivery.js'
import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../contexts/LanguageContext'
import api from '../lib/api'
import { useSiteSettings } from '../contexts/SiteSettingsContext'
import { whatsAppUrl } from '../lib/whatsApp.js'
import { contactInterestLabel, findContactInterest } from '../lib/contactInterests.js'
import { enquiryCopy, initialInterest } from '../lib/enquiry.js'
import { homeUI } from '../lib/homeUI.js'
import { homeIntent, intentInterest } from '../lib/homeIntent.js'
import useContactInterests from '../lib/useContactInterests'
import './homeQuote.css'

const propertyInterests = ['buying', 'selling', 'renting', 'realestate', 'real_estate', 'general']

export default function HomeQuote({ requested, onClose, interiorMessage = '', renovationMessage = '', architectureMessage = '', renewalMessage = '', searchSummary = '' }) {
  const { language, t } = useLanguage()
  const { settings } = useSiteSettings()
  const ui = homeUI(language)
  const c = t.contactPage
  const copy = enquiryCopy[language] || enquiryCopy.en
  const dialog = useRef(null)
  const sending = useRef(false)
  const [status, setStatus] = useState('idle')
  const [choice, setChoice] = useState(null)
  const [message, setMessage] = useState(null)

  // Keep the same value/label contract as the full contact page, even if
  // the admin's list arrives after the visitor has started typing.
  const interests = useContactInterests()
  const property = requested === 'realestate'
  const renewal = requested === 'renewal'
  const target = renewal ? 'construction'
    : property && findContactInterest(interests, 'real_estate') ? 'real_estate' : requested
  const intent = property && searchSummary
    ? { target, subject: t.services.items.realestate.label, message: ui.realEstateMessage }
    : homeIntent(language, requested)
  const preferred = intent ? intentInterest(intent, interests)?.value : initialInterest(interests, target)
  const selection = interests.find(item => item.value === choice)
    || interests.find(item => item.value === preferred)
  const isProperty = item => propertyInterests.includes(item.id)
  const options = property || propertyInterests.includes(intent?.target)
    ? [...interests.filter(isProperty), ...interests.filter(item => !isProperty(item))]
    : interests
  const inRenewal = renewal && selection?.value === preferred
  const inProperty = property && !searchSummary && selection && isProperty(selection)
  // Keep search criteria when switching between buying and renting, never
  // on a sale or unrelated service. User edits (even clearing) always win.
  const active = selection && selection.value === preferred ? intent
    : searchSummary && ['buying', 'renting'].includes(selection?.id) ? homeIntent(language, selection.id) : null
  const pageDraft = requested === 'interior_design' ? interiorMessage
    : requested === 'renovation' ? renovationMessage
      : requested === 'architecture' ? architectureMessage : ''
  const studio = selection?.id === requested && pageDraft
  const studioLabel = requested === 'renovation' ? t.renovationPage.h1
    : requested === 'architecture' ? t.architecturePage.h1 : t.interiorPage.h1
  const suggested = active && [active.message, searchSummary].filter(Boolean).join('\n')
  const prefill = studio || suggested || (inRenewal ? renewalMessage || ui.renewalMessage : inProperty ? ui.realEstateMessage : '')
  const subject = studio ? studioLabel : active ? active.subject : inRenewal ? ui.renewal : inProperty ? t.services.items.realestate.label : c.label

  const propertyRequest = active && (searchSummary || ['selling', 'buying', 'renting'].includes(requested))
    ? t.highlights[requested === 'selling' ? 'selling' : 'buying'] : null

  useLayoutEffect(() => {
    const node = dialog.current
    const trigger = document.activeElement
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    node.showModal()
    return () => {
      node.close()
      root.style.overflow = previousOverflow
      if (trigger?.isConnected) trigger.focus({ preventScroll: true })
    }
  }, [])

  function openWhatsApp() {
    const topic = selection && selection.id !== 'general' ? contactInterestLabel(selection, language) : ''
    // Build the external link only on this explicit action. Contact inputs
    // stay with the website form and the visitor reviews the draft in WhatsApp.
    const draft = (message ?? prefill).trim() || copy.message
    const url = whatsAppUrl(settings, topic, draft)
    if (url) window.open(url, '_blank', 'noopener,noreferrer')
  }

  async function submit(event) {
    event.preventDefault()
    if (!selection || sending.current) return
    const form = event.currentTarget
    const data = new FormData(form)
    const payload = { interestType: selection.value }
    for (const key of ['name', 'email', 'phone', 'message']) {
      payload[key] = String(data.get(key) || '').trim()
      if (!payload[key]) {
        const field = form.elements.namedItem(key)
        if (key === 'message') setMessage('')
        field.value = ''
        field.reportValidity()
        return
      }
    }
    sending.current = true
    setStatus('sending')
    try {
      const { data: result } = await api.post('/contact', payload, contactOptions)
      if (!result?.success) throw new Error()
      setStatus('sent')
    } catch (error) {
      sending.current = false
      setStatus(deliveryUncertain(error) ? 'uncertain' : 'failed')
    }
  }

  return (
    <dialog ref={dialog} className="vk-home-quote" aria-labelledby="home-quote-title"
      onCancel={event => { event.preventDefault(); onClose() }}>
      <div className="vq-head">
        <p>{subject}</p>
        <h2 id="home-quote-title">{propertyRequest?.btn || ui.quote}</h2>
        <button type="button" className="vq-close" aria-label={ui.close} onClick={onClose}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="m4 4 12 12M16 4 4 16" />
          </svg>
        </button>
      </div>
      {status === 'sent' ? (
        <div className="vq-done">
          <p role="status">{c.messageSent}</p>
          <button type="button" className="vq-submit" onClick={onClose}>{ui.close}</button>
        </div>
      ) : (
        <form onSubmit={submit} aria-busy={status === 'sending'}>
          <fieldset disabled={status === 'sending'}>
            <label htmlFor="home-quote-interest">{c.interestLabel}
              <select id="home-quote-interest" name="interestType" required value={selection?.value || ''}
                onChange={event => setChoice(event.target.value)}>
                {!selection && <option value="" disabled>{c.interestLabel}</option>}
                {options.map(interest => (
                  <option key={interest.id} value={interest.value}>{contactInterestLabel(interest, language)}</option>
                ))}
              </select>
            </label>
            <button type="button" className="vq-whatsapp" onClick={openWhatsApp}>
              {c.whatsappBtn || 'WhatsApp'}
              <svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M5 15 15 5M5 5h10v10" />
              </svg>
            </button>
            <label>{c.nameLabel}
              <input name="name" autoComplete="name" required placeholder={c.namePlaceholder} />
            </label>
            <div className="vq-pair">
              <label>{c.emailLabel}
                <input name="email" type="email" dir="ltr" autoComplete="email" required placeholder={c.emailPlaceholder} />
              </label>
              <label>{c.phoneLabel}
                <input name="phone" type="tel" dir="ltr" autoComplete="tel" required placeholder="+90 5xx xxx xx xx" />
              </label>
            </div>
            <label>{c.messageLabel}
              <textarea name="message" rows={studio || (active && searchSummary) || (inRenewal && renewalMessage) ? 6 : 3} required value={message ?? prefill}
                onChange={event => setMessage(event.target.value)} aria-describedby="home-quote-hint" />
            </label>
            <p id="home-quote-hint">{propertyRequest?.desc || copy.hint}</p>
            {status === 'uncertain' && <p className="vq-error" role="alert">{deliveryNotice(language)}</p>}
            {status === 'failed' && <p className="vq-error" role="alert">{c.messageFailed}</p>}
            <div className="vq-actions">
              <Link to="/privacy?section=kvkk" target="_blank" rel="noopener noreferrer">{t.documents[1].title}</Link>
              <button className="vq-submit" type="submit" disabled={!selection || status === 'sending'}>
                {status === 'sending' ? c.sending : c.sendBtn}
              </button>
            </div>
          </fieldset>
        </form>
      )}
    </dialog>
  )
}
