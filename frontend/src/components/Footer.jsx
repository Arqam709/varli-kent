import { Link } from 'react-router-dom'
import { useSiteSettings } from '../contexts/SiteSettingsContext'
import { useLanguage } from '../contexts/LanguageContext'
import { homeContacts } from '../lib/homeShowcase.js'
import { homeUI } from '../lib/homeUI.js'
import BusinessIdentity from './BusinessIdentity'
import './footer.css'

function FooterLinks({ heading, items }) {
  return (
    <div>
      <h3>{heading}</h3>
      <ul>
        {items.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}
      </ul>
    </div>
  )
}

export default function Footer() {
  const { settings } = useSiteSettings()
  const { language, t } = useLanguage()
  const ui = homeUI(language)
  const { phone, tel, wa, map, email, address, hours } = homeContacts(settings)
  const { links, company, browse, rights } = t.footer
  const services = t.services.items
  const socials = [
    ['WhatsApp', wa], ['Instagram', settings?.instagram], ['LinkedIn', settings?.linkedin],
  ].filter(([, url]) => /^https:\/\//i.test(url))

  return (
    <footer className="vk-footer">
      <div className="vk-foot-grid">
        <div className="vk-foot-office">
          <Link to="/" className="vk-foot-brand" dir="ltr">VARLI <span>KENT</span></Link>
          <address>
            {address && <p>{address}</p>}
            {map && <a href={map} target="_blank" rel="noopener noreferrer">{t.contactPage.viewOnMaps} ↗</a>}
            {phone && <a dir="ltr" href={tel}>{phone}</a>}
            {email && <a dir="ltr" href={`mailto:${email}`}>{email}</a>}
          </address>
          {socials.length > 0 && (
            <div className="vk-foot-social">
              {socials.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noopener noreferrer">{name} ↗</a>)}
            </div>
          )}
          <dl className="vk-foot-hours" aria-label={t.contactPage.officeHours}>
            {Object.entries(hours).map(([day, time]) => (
              <div key={day}>
                <dt>{t.contactPage[day]}</dt>
                <dd dir={time ? 'ltr' : 'auto'}>{time || t.contactPage.closed}</dd>
              </div>
            ))}
          </dl>
        </div>
        <FooterLinks heading={company} items={[
          ['/', t.nav.home], ['/about', ui.about], ['/team', t.nav.team],
          ['/#references', ui.references], ['/contact', t.nav.contact],
        ]} />
        <FooterLinks heading={t.nav.services} items={[
          ['/architecture', services.architecture.label], ['/interior-design', services.interior.label],
          ['/renovation', services.renovation.label], ['/construction', services.construction.label],
          ['/properties', services.realestate.label], ['/kentsel-donusum-kat-karsiligi', ui.renewal],
        ]} />
        <FooterLinks heading={browse} items={[
          ['/buy', links.forSale], ['/rent', links.forRent],
          ['/properties?featured=true', links.featured], ['/favourites', links.favourites],
        ]} />
      </div>
      <details className="vk-foot-identity">
        <summary>{t.nav.contact} · {t.businessLabels.company}</summary>
        <BusinessIdentity />
      </details>
      <div className="vk-foot-bottom">
        <span>{rights.replace('2025', String(new Date().getFullYear()))}</span>
        <div className="vk-foot-policies">
          <Link to="/privacy">{t.privacyPolicy.title}</Link>
          {t.documents.slice(1).map(doc => <Link key={doc.path} to={doc.path}>{doc.title}</Link>)}
        </div>
      </div>
    </footer>
  )
}
