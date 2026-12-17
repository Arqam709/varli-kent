import { useState, useEffect, useRef } from 'react'
import { useLanguage } from '../contexts/LanguageContext'
import { connectRail, visibleEntries } from '../lib/homeRail.js'

const actions = {
  tr: ['Otomatik geçişi duraklat', 'Otomatik geçişi başlat'],
  en: ['Pause rotation', 'Start rotation'],
  de: ['Automatischen Wechsel anhalten', 'Automatischen Wechsel starten'],
  ru: ['Приостановить смену слайдов', 'Включить смену слайдов'],
  ar: ['إيقاف العرض التلقائي مؤقتًا', 'بدء العرض التلقائي'],
  ur: ['خودکار تبدیلی روکیں', 'خودکار تبدیلی شروع کریں'],
}

export default function HomeRail({ children, size = 1 }) {
  const { language, t } = useLanguage()
  const [pause, play] = actions[language] || actions.en
  const root = useRef(null)
  const [{ index, paused }, update] = useState({ index: 0, paused: false })
  const count = children.length
  const rotates = count > size
  useEffect(() => {
    if (rotates) return connectRail(root.current, count, update)
  }, [count, language, rotates])
  return (
    <div className="vk-rail" ref={root} data-size={size}>
      <div className="vk-rail-items" aria-live={paused ? 'polite' : 'off'} aria-atomic="true">
        {visibleEntries(children, index, size)}
      </div>
      {rotates && (
        <div className="vk-rail-tools">
          <button type="button" data-step="-1" aria-label={t.common.previous}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7" /></svg>
          </button>
          <span className="vk-position" dir="ltr">{String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
          <button type="button" data-step="1" aria-label={t.common.next}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7" /></svg>
          </button>
          <button type="button" data-toggle="" data-play={play} data-pause={pause} aria-label={paused ? play : pause}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path hidden={paused} d="M8 5v14M16 5v14" strokeWidth="3" />
              <path hidden={!paused} d="M7 4l12 8-12 8z" fill="currentColor" />
            </svg>
          </button>
        </div>
      )}
    </div>
  )
}
