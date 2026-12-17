import { useState, useEffect, useRef } from 'react'
import { useLanguage } from '../contexts/LanguageContext'
import { connectRail, visibleEntries } from '../lib/homeRail.js'

export default function HomeRail({ children, size = 1 }) {
  const { language, t } = useLanguage()
  const root = useRef(null)
  const [{ index, manual }, update] = useState({ index: 0, manual: false })
  const count = children.length
  const rotates = count > size
  useEffect(() => {
    if (rotates) return connectRail(root.current, count, update)
  }, [count, language, rotates])
  return (
    <div className="vk-rail" ref={root} data-size={size}>
      <div className="vk-rail-items" aria-live={manual ? 'polite' : 'off'} aria-atomic="true">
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
        </div>
      )}
    </div>
  )
}
