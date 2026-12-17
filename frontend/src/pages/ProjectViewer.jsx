import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../contexts/LanguageContext'
import { homeUI, serviceInterest } from '../lib/homeUI.js'
import { projectInfo } from '../lib/homeShowcase.js'

export default function ProjectViewer({ projects, index, routes, onSelect, onClose, onQuote }) {
  const { t, language } = useLanguage()
  const dialog = useRef(null)
  const current = projects[index]
  const label = current.intent === 'renewal' ? homeUI(language).renewal : t.services.items[current.service].label
  const { title, caption, detail, video } = projectInfo(current, language, label)
  const move = step => onSelect(projects[(index + step + projects.length) % projects.length].url)

  useLayoutEffect(() => {
    const node = dialog.current
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    const trigger = document.activeElement
    node.showModal()
    root.style.overflow = 'hidden'
    return () => {
      node.close()
      root.style.overflow = previousOverflow
      if (trigger?.isConnected) trigger.focus({ preventScroll: true })
    }
  }, [])
  useLayoutEffect(() => { dialog.current.scrollTop = 0 }, [index])

  function handleKey(event) {
    if (event.target.tagName === 'VIDEO' || event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const step = event.key === 'ArrowRight' ? 1 : -1
    move(getComputedStyle(dialog.current).direction === 'rtl' ? -step : step)
  }

  return (
    <dialog className="vk-view" data-kind={current.intent ? 'service' : 'project'} ref={dialog} aria-labelledby="vk-view-name" onKeyDown={handleKey}
      onCancel={e => { e.preventDefault(); onClose() }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="vk-view-bar">
        <button type="button" aria-label={t.common.close} onClick={onClose} className="vk-exit">×</button>
        <span dir="ltr" aria-live="polite">{index + 1} / {projects.length}</span>
        {projects.length > 1 && <>
          <button type="button" aria-label={t.common.previous} onClick={() => move(-1)} className="vk-prev">←</button>
          <button type="button" aria-label={t.common.next} onClick={() => move(1)} className="vk-next">→</button>
        </>}
      </div>
      <div className="vk-view-body">
        <div className="vk-canvas">
          {current.intent ? (
            <span aria-hidden="true" className="vk-cover-frame" data-tile={current.tile}>
              <img src={current.cover} key={current.cover} alt="" />
            </span>
          ) : video
            ? <video key={current.url} src={current.url} controls preload="metadata" playsInline aria-label={title} />
            : <img key={current.url} src={current.cropUrl || current.url} alt={caption || title}
                onError={e => { if (e.currentTarget.getAttribute('src') !== current.url) e.currentTarget.src = current.url }} />}
        </div>
        <div className="vk-description">
          <p className="vk-kicker">{label}</p>
          <h2 id="vk-view-name" aria-live="polite">{title}</h2>
          {caption && <p>{caption}</p>}
          {detail && <p>{detail}</p>}
          <div className="vk-actions">
            <button type="button" className="vk-quote" aria-haspopup="dialog"
              onClick={() => onQuote(current.intent || serviceInterest(current.service))}>{homeUI(language).quote}</button>
            <Link className="vk-text-link" to={current.intent === 'renewal' ? '/#renewal' : routes[current.service]} onClick={onClose}>{label} <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </div>
    </dialog>
  )
}
