import { galleryText } from './galleryCopy.js'
import { editableText, localizedText } from './localizedText.js'

// Gallery records are ordered individual media. Matching their original title
// (never its machine translation) keeps the same gallery across languages.
// The first visible item is the cover. Untitled legacy images stay independent.
export function workProjects(images, language, fallbackTitle = '') {
  const projects = new Map()
  for (const item of Array.isArray(images) ? images : []) {
    if (item?.visible === false || typeof item?.url !== 'string' || !item.url.trim()) continue
    const source = editableText(item.title).trim().normalize('NFC')
    const title = galleryText(item.title, language, localizedText(item.title, language)).trim()
    const caption = galleryText(item.caption, language, localizedText(item.caption, language)).trim()
    const detailText = galleryText(item.detailText, language, localizedText(item.detailText, language)).trim()
    const service = item.serviceType || item.service || ''
    const key = source ? JSON.stringify([service, source]) : Symbol()
    const slide = {
      _id: item._id || item.url, url: item.url, cropUrl: item.cropUrl,
      video: /\/video\/|\.(mp4|mov|webm|avi)(?:[?#]|$)/i.test(item.url),
      caption: (title && caption !== title) ? caption : '',
      detailText,
    }
    if (!projects.has(key)) {
      projects.set(key, {
        _id: slide._id, service, title: title || caption || fallbackTitle,
        caption: slide.caption, detailText, cover: slide, slides: [],
      })
    }
    const project = projects.get(key)
    if (!project.slides.some(other => other.url === slide.url)) project.slides.push(slide)
  }
  return Array.from(projects.values())
}

export function workLabels(language) {
  const labels = {
    tr: ['Proje', 'Önceki proje', 'Sonraki proje', 'Önceki görsel', 'Sonraki görsel', 'Kapat', 'Görsel'],
    en: ['Project', 'Previous project', 'Next project', 'Previous image', 'Next image', 'Close', 'Image'],
    de: ['Projekt', 'Vorheriges Projekt', 'Nächstes Projekt', 'Vorheriges Bild', 'Nächstes Bild', 'Schließen', 'Bild'],
    es: ['Proyecto', 'Proyecto anterior', 'Proyecto siguiente', 'Imagen anterior', 'Imagen siguiente', 'Cerrar', 'Imagen'],
    ar: ['المشروع', 'المشروع السابق', 'المشروع التالي', 'الصورة السابقة', 'الصورة التالية', 'إغلاق', 'صورة'],
    ur: ['منصوبہ', 'پچھلا منصوبہ', 'اگلا منصوبہ', 'پچھلی تصویر', 'اگلی تصویر', 'بند کریں', 'تصویر'],
    ru: ['Проект', 'Предыдущий проект', 'Следующий проект', 'Предыдущее фото', 'Следующее фото', 'Закрыть', 'Фото'],
    zh: ['项目', '上一个项目', '下一个项目', '上一张', '下一张', '关闭', '图片'],
    ja: ['プロジェクト', '前のプロジェクト', '次のプロジェクト', '前の画像', '次の画像', '閉じる', '画像'],
  }
  const [project, prev, next, back, forward, close, photo] = labels[language] || labels.en
  return { project, prev, next, back, forward, close, photo, rtl: language === 'ar' || language === 'ur' }
}

export function workCount(start, total) {
  return String(start + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0')
}

// Measure the actual card pitch, including the gutter. Snap points follow
// the CSS breakpoints without duplicating cards or stealing page scroll.
export function bindWorkTrack(track, onChange) {
  let last = 0
  let target = 0
  let pending = 0
  const measure = () => {
    const first = track.children[0]
    const second = track.children[1]
    const pitch = second && Math.abs(second.offsetLeft - first.offsetLeft)
    if (!pitch || !track.clientWidth) return null
    const visible = Math.max(1, Math.round(track.clientWidth / pitch))
    const limit = Math.max(0, track.children.length - visible)
    const rtl = getComputedStyle(track).direction === 'rtl'
    const edge = rtl ? 'right' : 'left'
    // Padding leaves room for the focus outline in both directions.
    const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0
    const offset = (track.getBoundingClientRect()[edge] - first.getBoundingClientRect()[edge]) * (rtl ? -1 : 1) + pad
    const start = Math.max(0, Math.min(limit, Math.round(offset / pitch)))
    return { pitch, limit, start, visible, offset, rtl }
  }
  // Re-render only when the visible set changes, not at every pixel of a swipe.
  let previous
  const update = () => {
    pending = 0
    const position = measure() || { start: 0, limit: 0, visible: 1 }
    if (previous && position.start === previous.start && position.limit === previous.limit &&
        position.visible === previous.visible) return
    previous = position
    onChange({ start: position.start, limit: position.limit, visible: position.visible })
  }
  const schedule = () => {
    if (!pending) pending = requestAnimationFrame(update)
  }
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null
  observer?.observe(track)
  track.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  update()
  return {
    step(delta) {
      const pos = measure()
      if (!pos?.limit) return
      const t = Date.now()
      const current = t - last < 350 ? target : pos.start
      last = t
      target = (current + delta + pos.limit + 1) % (pos.limit + 1)
      const left = track.scrollLeft + (target * pos.pitch - pos.offset) * (pos.rtl ? -1 : 1)
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
      if (track.scrollTo) track.scrollTo({ left, behavior })
      else track.scrollLeft = left
      schedule()
    },
    destroy() {
      observer?.disconnect()
      cancelAnimationFrame(pending)
      track.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    },
  }
}
