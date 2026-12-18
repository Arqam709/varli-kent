import { Link } from 'react-router-dom'
import { useLanguage } from '../contexts/LanguageContext'
import { noticeCopy } from '../lib/noticeCopy'
import './privacyNotice.css'

export default function DataNotice({ purpose }) {
  const { language, t } = useLanguage()
  const copy = noticeCopy[language] || noticeCopy.en
  return (
    <div className="vk-data-notice" data-notice-purpose={purpose} role="note">
      {copy[purpose]}{' '}
      <Link to="/privacy?section=kvkk" target="_blank" rel="noopener noreferrer">
        {t.documents[1].title}
      </Link>
    </div>
  )
}
