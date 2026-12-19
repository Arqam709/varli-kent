import BusinessIdentity from '../components/BusinessIdentity'
import { businessIdentity } from '../lib/businessIdentity.js'
import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useLanguage } from '../contexts/LanguageContext'
import { useSiteSettings } from '../contexts/SiteSettingsContext'
import { homeContacts } from '../lib/homeShowcase.js'
import useSeo from '../lib/useSeo'
import './documents.css'

export default function PrivacyPolicyPage() {
  const { t, language } = useLanguage()
  const { settings } = useSiteSettings()
  const { phone, tel, email } = homeContacts(settings)
  const p = t.privacyPolicy
  const { search } = useLocation()
  const section = new URLSearchParams(search).get('section')
  const page = t.documents.find(doc => doc.path === '/privacy?section=' + section) || t.documents[0]
  const isCompany = page.path === '/privacy?section=company'
  useEffect(() => { window.scrollTo(0,0) }, [search])
  useSeo({
    title: t.seo.privacy,
    description: t.seoDescriptions.privacy,
    language,
    path: '/privacy',
  })
  return (
    <article className="vk-document">
      <header>
        <p>{p.label}</p>
        <h1>{page.title}</h1>
        {page.lastUpdated && <small>{page.lastUpdated}</small>}
      </header>
      <div className="vk-doc-layout">
        <nav aria-label={p.label}>
          {t.documents.map(doc => (
            <Link key={doc.path} to={doc.path} aria-current={doc === page ? 'page' : undefined}>{doc.title}</Link>
          ))}
        </nav>
        <div>
          {isCompany && <BusinessIdentity />}
          {page.sections.map(({ heading, body }) => (
            <section key={heading}><h2>{heading}</h2><p>{body}</p></section>
          ))}
          <address>
            {!isCompany && <><bdi dir="ltr">{businessIdentity.title}</bdi><br />
              <bdi dir="ltr">{businessIdentity.address}</bdi><br /></>}
            {phone && <a dir="ltr" href={tel}>{phone}</a>}{phone && email && ' · '}{email && <a dir="ltr" href={'mailto:' + email}>{email}</a>}
          </address>
        </div>
      </div>
    </article>
  )
}
