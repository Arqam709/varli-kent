import { useEffect, useRef, useState } from 'react'
import api from '../lib/api'
import { loadGalleries } from '../lib/homeShowcase.js'

export default function useHomeProjects(active, settings) {
  const marker = useRef(null)
  const [projects, setProjects] = useState([])
  const enabled = settings?.showroomEnabled
  // The initial context contains illustrative settings with no database id.
  const ready = active && Boolean(settings?._id && enabled)

  useEffect(() => {
    if (!ready) return
    const controller = new AbortController()
    let observer
    const load = () => {
      observer?.disconnect()
      loadGalleries((path, options) => api.get(path, options), enabled, controller.signal)
        .then(items => { if (!controller.signal.aborted) setProjects(items) })
    }
    if (marker.current && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) load()
      }, { rootMargin: '700px' })
      observer.observe(marker.current)
    } else {
      load()
    }
    return () => {
      observer?.disconnect()
      controller.abort()
    }
  }, [ready, enabled])

  return { marker, projects: ready ? projects.filter(item => enabled[item.service] !== false) : [] }
}
