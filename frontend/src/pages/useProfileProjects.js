import { useEffect, useState } from 'react'
import { useSiteSettings } from '../contexts/SiteSettingsContext'
import { useLanguage } from '../contexts/LanguageContext'
import api from '../lib/api'
import { loadGalleries } from '../lib/homeShowcase.js'
import { workProjects, workLabels } from '../lib/workGallery.js'

export function useProfileProjects(active) {
  const { settings } = useSiteSettings()
  const { language } = useLanguage()
  const [result, setResult] = useState(null)
  const enabled = settings?._id && settings.showroomEnabled
  useEffect(() => {
    if (!active || !enabled) return
    const controller = new AbortController()
    const options = { ...enabled, construction: false }
    loadGalleries((path, config) => api.get(path, config), options, controller.signal)
      .then(images => { if (!controller.signal.aborted) setResult({ enabled, images }) })
    return () => controller.abort()
  }, [active, enabled])
  const images = active && enabled && result?.enabled === enabled ? result.images : []
  return workProjects(images, language, workLabels(language).project)
}
