import { createContext, useContext, useState, useEffect } from 'react'
import { homeContacts } from '../lib/homeShowcase.js'
import api from '../lib/api'

const office = homeContacts()
const DEFAULT = {
  email: office.email,
  phone: office.phone,
  whatsapp: office.wa.split('/').pop(),
  address: office.address,
  mapsUrl: office.map,
  instagram: '',
  linkedin: '',
  showroomEnabled: { architecture: true, interior: true, construction: true, renovation: true },
}

const SiteSettingsContext = createContext(DEFAULT)

export const SiteSettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(DEFAULT)

  useEffect(() => {
    api.get('/settings')
      .then(r => { if (r.data.settings) setSettings(r.data.settings) })
      .catch(() => {})
  }, [])

  return (
    <SiteSettingsContext.Provider value={{ settings, setSettings }}>
      {children}
    </SiteSettingsContext.Provider>
  )
}

export const useSiteSettings = () => useContext(SiteSettingsContext)
