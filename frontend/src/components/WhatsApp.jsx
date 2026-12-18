import { useLayoutEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useLanguage } from '../contexts/LanguageContext'
import { useSiteSettings } from '../contexts/SiteSettingsContext'
import { publicWhatsApp } from '../lib/whatsApp.js'
import './WhatsApp.css'

export default function WhatsApp() {
  const { settings } = useSiteSettings()
  const { language, t } = useLanguage()
  const { pathname } = useLocation()
  const href = publicWhatsApp(settings, language, pathname, t.services.items)
  const launcher = useRef(null)
  useLayoutEffect(() => {
    const link = launcher.current
    const form = document.querySelector('.vku-form')
    if (!link || !form || typeof IntersectionObserver === 'undefined') return
    // Only watch the bottom strip occupied by the launcher. Once visitors
    // scroll past the parcel fields they can reach WhatsApp again immediately.
    let observer
    function observeForm() {
      observer?.disconnect()
      const inset = Math.max(0, window.innerHeight - 112)
      observer = new IntersectionObserver(([entry]) => {
        link.toggleAttribute('data-over-form', entry.isIntersecting)
      }, { rootMargin: '-' + inset + 'px 0px 0px' })
      observer.observe(form)
    }
    observeForm()
    window.addEventListener('resize', observeForm)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', observeForm)
      link.removeAttribute('data-over-form')
    }
  }, [pathname])
  if (!href) return null
  const label = t.contactPage.whatsappBtn || 'WhatsApp'
  return (
    <a ref={launcher} href={href} className="vk-whatsapp-float" aria-label={label} title={label}
      target="_blank" rel="noopener noreferrer">
      <svg width="26" height="26" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
        <path d="M12 0C5.373 0 0 5.373 0 12c0 2.124.553 4.12 1.523 5.851L.057 23.535a.75.75 0 00.937.93l5.815-1.484A11.946 11.946 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.698 9.698 0 01-4.964-1.364l-.356-.213-3.694.943.975-3.605-.232-.371A9.705 9.705 0 012.25 12C2.25 6.615 6.615 2.25 12 2.25S21.75 6.615 21.75 12 17.385 21.75 12 21.75z"/>
      </svg>
    </a>
  )
}
