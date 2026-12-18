import { Link } from 'react-router-dom'
import { useLanguage } from '../contexts/LanguageContext'
import { businessIdentity as company } from '../lib/businessIdentity.js'
import './businessIdentity.css'

export default function BusinessIdentity({ compact = false }) {
  const { t } = useLanguage()
  const labels = t.businessLabels
  if (compact) {
    return (
      <aside className="vk-company-card">
        <Link to="/privacy?section=company">
          {labels.company}<span aria-hidden="true">↗</span>
        </Link>
        <p><bdi dir="ltr">{company.title}</bdi></p>
        <p><bdi dir="ltr">{company.licenseName} · {company.licenseNumber}</bdi></p>
      </aside>
    )
  }

  return (
    <dl className="vk-company-rows">
      {Object.entries(company).filter(([, value]) => value).map(([key, value]) => (
        <div key={key}>
          <dt>{labels[key]}</dt>
          <dd><bdi dir="ltr">{value}</bdi></dd>
        </div>
      ))}
      <div>
        <dt>{labels.regulator}</dt>
        <dd>{labels.authority}</dd>
      </div>
    </dl>
  )
}
