import { useEffect, useRef, useState } from 'react'
import api from '../lib/api'
import { loadGalleries } from '../lib/homeShowcase.js'

export default function useHomeProjects(active, settings) {
  const marker = useRef(null)
  const [near, setNear] = useState(() => typeof IntersectionObserver === 'undefined')
  const [projects, setProjects] = useState([])
  const enabled = settings?.showroomEnabled
  // The initial context contains illustrative settings with no database id.
  const ready = active && near && Boolean(settings?._id && enabled)

  // Some browsers fetch lazy images several screens before they are visible.
  // Observe the full section so a jump to its middle also loads the covers.
  // A settings outage must never prevent loading the local service images.
  useEffect(() => {
    if (near || !marker.current) return
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect()
        setNear(true)
      }
    }, { rootMargin: '700px 0px' })
    observer.observe(marker.current)
    return () => observer.disconnect()
  }, [active, near])

  useEffect(() => {
    if (!ready) return
    const controller = new AbortController()
    loadGalleries((path, options) => api.get(path, { ...options, timeout: 15000 }), enabled, controller.signal)
      .then(items => { if (!controller.signal.aborted) setProjects(items) })
    return () => controller.abort()
  }, [ready, enabled])

  return { marker, near, projects: ready ? projects.filter(item => enabled[item.service] !== false) : [] }
}
