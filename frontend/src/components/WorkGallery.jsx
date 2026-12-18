import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLanguage } from '../contexts/LanguageContext'
import { bindWorkTrack, workCount, workLabels, workProjects } from '../lib/workGallery.js'
import './WorkGallery.css'

function Media({ slide, alt = '', expanded }) {
  if (slide.video) return (
    <video src={slide.url} aria-label={alt || undefined} controls={expanded} preload="metadata" muted={!expanded} playsInline />
  )
  return (
    <img loading={expanded ? 'eager' : 'lazy'} alt={alt} decoding="async"
      src={(expanded && slide.cropUrl) || slide.url}
      onError={ev => {
        if (slide.cropUrl && ev.currentTarget.getAttribute('src') !== slide.url) ev.currentTarget.src = slide.url
      }} />
  )
}

function Arrow({ label, step, onClick, rtl }) {
  return <button className="vwg-arrow" aria-label={label} type="button" onClick={onClick}>
    <span aria-hidden="true">{(step > 0) !== rtl ? '→' : '←'}</span>
  </button>
}

export function WorkDialog({ list, index = 0, onClose }) {
  const { language } = useLanguage()
  const t = workLabels(language)
  const ref = useRef(null)
  const touch = useRef(null)
  const [position, setPosition] = useState({ project: index, slide: 0 })
  const active = list[position.project] ? position.project : 0
  const item = list[active]
  const slides = item?.slides || []
  const photo = slides[position.slide] ? position.slide : 0
  const media = slides[photo]

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    dialog.showModal()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = previous
    }
  }, [])

  if (!media) return null
  function project(delta) {
    setPosition({ project: (active + delta + list.length) % list.length, slide: 0 })
    ref.current.scrollTop = 0
  }
  function change(delta) {
    if (slides.length === 1) return project(delta)
    setPosition({ project: active, slide: (photo + delta + slides.length) % slides.length })
  }
  const direction = t.rtl ? -1 : 1
  return createPortal(
    <dialog className="vwg-modal" ref={ref} dir={t.rtl ? 'rtl' : 'ltr'} aria-label={item.title}
      onCancel={e => { e.preventDefault(); onClose() }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      onKeyDown={e => {
        if (e.target.tagName === 'VIDEO' || e.ctrlKey || e.altKey || e.metaKey) return
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose() }
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault()
          change(direction * (e.key === 'ArrowRight' ? 1 : -1))
        }
      }}>
      <div className="vwg-frame">
        <button className="vwg-x" type="button" onClick={onClose} aria-label={t.close}>×</button>
        <div className="vwg-view">
          <div className="vwg-photo"
            onTouchStart={e => { touch.current = e.touches.length === 1 && !media.video ? e.touches[0] : null }}
            onTouchEnd={e => {
              const start = touch.current
              touch.current = null
              if (!start) return
              const dx = start.clientX - e.changedTouches[0].clientX
              const dy = start.clientY - e.changedTouches[0].clientY
              if (Math.abs(dx) > Math.max(54, Math.abs(dy) * 1.35)) change(Math.sign(dx) * direction)
            }}>
            <Media key={media.url} slide={media} expanded alt={media.caption || item.title} />
          </div>
          {slides.length > 1 && <div className="vwg-images">
            <Arrow label={t.back} step={-1} onClick={() => change(-1)} rtl={t.rtl} />
            <div className="vwg-thumbs">
              {slides.map((slide, i) => (
                <button key={slide._id} type="button" aria-label={t.photo + ' ' + (i + 1)}
                  aria-pressed={i === photo} onClick={() => setPosition({ project: active, slide: i })}>
                  {slide.video ? '▷' : <Media slide={slide} />}
                </button>
              ))}
            </div>
            <span aria-live="polite" dir="ltr">{workCount(photo, slides.length)}</span>
            <Arrow label={t.forward} step={1} onClick={() => change(1)} rtl={t.rtl} />
          </div>}
        </div>
        <div className="vwg-copy">
          <small>{t.project} · <bdi dir="ltr">{workCount(active, list.length)}</bdi></small>
          <div aria-live="polite">
            <h2 dir="auto">{item.title}</h2>
            {(media.caption || item.caption) && <p dir="auto">{media.caption || item.caption}</p>}
            {(media.detailText || item.detailText) && <p dir="auto">{media.detailText || item.detailText}</p>}
          </div>
          {list.length > 1 && <div className="vwg-pager">
            <Arrow label={t.prev} step={-1} onClick={() => project(-1)} rtl={t.rtl} />
            <button className="vwg-next" type="button" onClick={() => project(1)}>{t.next} <span aria-hidden="true">{t.rtl ? '←' : '→'}</span></button>
          </div>}
        </div>
      </div>
    </dialog>, document.body)
}

export default function WorkGallery({ images, service, dark }) {
  const { language } = useLanguage()
  const t = workLabels(language)
  const list = useMemo(() => workProjects(images, language, t.project), [images, language, t.project])
  const [selected, setSelected] = useState(null)
  const [{ start, limit, visible }, setState] = useState({ start: 0, limit: 0, visible: 1 })
  const rail = useRef(null)
  const track = useRef(null)

  useEffect(() => {
    if (!rail.current) return
    const control = bindWorkTrack(rail.current, setState)
    track.current = control
    return () => control.destroy()
  }, [list])

  if (!list.length) return null
  const active = list.findIndex(p => p._id === selected)
  return (
    <div className="vwg" data-service={service} data-dark={dark || undefined} dir={t.rtl ? 'rtl' : 'ltr'}>
      <div className="vwg-rail" ref={rail}>
        {list.map((item, i) => (
          <button key={item._id} className="vwg-card" type="button" aria-haspopup="dialog" onClick={() => setSelected(item._id)}>
            <span className="vwg-cover">
              <Media slide={item.cover} />
              <span className="vwg-number" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              {item.cover.video && <span aria-hidden="true" className="vwg-play">▷</span>}
            </span>
            <span className="vwg-name"><span dir="auto">{item.title}</span><span aria-hidden="true">{t.rtl ? '↖' : '↗'}</span></span>
            {(item.caption || item.detailText) && <span className="vwg-caption" dir="auto">{item.caption || item.detailText}</span>}
          </button>
        ))}
      </div>
      <div className="vwg-tools" hidden={!limit}>
        <span className="vwg-index" aria-live="polite" dir="ltr">{workCount(start, list.length)}</span>
        <span className="vwg-line" aria-hidden="true"><span style={{ width: Math.min(100, (start + visible) / list.length * 100) + '%' }} /></span>
        <Arrow label={t.prev} step={-1} onClick={() => track.current?.step(-1)} rtl={t.rtl} />
        <Arrow label={t.next} step={1} onClick={() => track.current?.step(1)} rtl={t.rtl} />
      </div>
      {active >= 0 && <WorkDialog list={list} index={active} onClose={() => setSelected(null)} />}
    </div>
  )
}
