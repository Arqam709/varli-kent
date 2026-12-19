import { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import api from '../lib/api'
import AdminLayout from '../components/AdminLayout'
import { useAuth } from '../contexts/AuthContext'
import { useSiteSettings } from '../contexts/SiteSettingsContext'
import { useLanguage } from '../contexts/LanguageContext'

const contactFields = ['email', 'phone', 'whatsapp', 'address', 'mapsUrl', 'instagram', 'linkedin']
const services = ['architecture', 'interior', 'construction', 'renovation']

function readSettings(data) {
  const record = data?.settings
  if (data?.success !== true || !record?._id ||
      !contactFields.every(key => typeof record[key] === 'string') ||
      !services.every(key => typeof record.showroomEnabled?.[key] === 'boolean')) {
    throw new Error('Incomplete settings response')
  }
  return record
}

// The API merges top-level fields. Never round-trip server metadata or
// app-owned switches such as designGenerationsEnabled from an older GET.
function changes(saved, form) {
  const delta = {}
  if (!saved || !form) return delta
  for (const key of contactFields) {
    if (form[key] !== saved[key]) delta[key] = form[key]
  }
  if (services.some(key => form.showroomEnabled[key] !== saved.showroomEnabled[key])) {
    delta.showroomEnabled = form.showroomEnabled
  }
  return delta
}

const AdminSiteSettings = () => {
  const { isOwner } = useAuth()
  const { setSettings } = useSiteSettings()
  const { t } = useLanguage()
  const p = t.adminPages?.settings || {}
  const c = t.adminPages?.common || {}
  const [form, setForm] = useState(null)
  const [saved, setSaved] = useState(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [saving, setSaving] = useState(false)
  const delta = changes(saved, form)
  const canSave = isOwner && !saving && !failed && Object.keys(delta).length > 0

  useEffect(() => {
    if (!isOwner) return
    const controller = new AbortController()
    api.get('/settings', { signal: controller.signal, timeout: 15000 })
      .then(({ data }) => {
        if (controller.signal.aborted) return
        const record = readSettings(data)
        setSaved(record)
        setForm(record)
      })
      .catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [isOwner, attempt])

  const handleSave = async (e) => {
    e.preventDefault()
    if (!canSave) return
    setSaving(true)
    try {
      const { data } = await api.put('/settings', delta, { timeout: 20000 })
      const record = readSettings(data)
      setSaved(record)
      setForm(record)
      setSettings(record)
      toast.success(c.saved || 'Settings saved')
    } catch {
      toast.error(c.saveFailed || 'Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  const inputCls = 'w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4b6741] bg-white'
  const labelCls = 'block text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1'

  if (!isOwner) return (
    <AdminLayout>
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-lg font-semibold text-slate-700">{p.ownerOnly || 'Owner access required'}</p>
      </div>
    </AdminLayout>
  )

  return (
    <AdminLayout>
      <div className="max-w-2xl space-y-8">
        <div>
          <h1 style={{ fontFamily: 'Cinzel, serif' }} className="text-2xl font-bold text-[#202a36]">{p.title || 'Site Settings'}</h1>
          <p className="mt-1 text-sm text-slate-500">{p.subtitle || 'Contact info and social links shown on all pages.'}</p>
        </div>

        {failed ? (
          <div role="alert" className="rounded-xl bg-white p-6 text-slate-700">
            <p>{t.errorBoundary.sectionFailed.replace('{section}', p.title)}</p>
            <button type="button" className="mt-3 font-semibold text-[#4b6741] underline"
              onClick={() => { setFailed(false); setAttempt(n => n + 1) }}>
              {t.errorBoundary.retry}
            </button>
          </div>
        ) : !form ? (
          <div className="flex justify-center py-10">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#4b6741] border-t-transparent" />
          </div>
        ) : (
          <form onSubmit={handleSave} aria-busy={saving}>
            <fieldset disabled={saving} className="min-w-0 space-y-8">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                <h2 className="text-sm font-semibold text-[#202a36] uppercase tracking-widest">{p.contactInfo || 'Contact Information'}</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>{p.email || 'Email'}</label>
                    <input className={inputCls} type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                  </div>
                  <div>
                    <label className={labelCls}>{p.phone || 'Phone'}</label>
                    <input className={inputCls} value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
                  </div>
                  <div>
                    <label className={labelCls}>{p.whatsapp || 'WhatsApp Number (digits only)'}</label>
                    <input className={inputCls} value={form.whatsapp} onChange={e => setForm(f => ({ ...f, whatsapp: e.target.value }))} placeholder="905301234567" />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>{p.address || 'Address'}</label>
                  <textarea rows={2} className={inputCls} value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
                </div>
                <div>
                  <label className={labelCls}>{p.mapsUrl || 'Google Maps URL'}</label>
                  <input className={inputCls} value={form.mapsUrl} onChange={e => setForm(f => ({ ...f, mapsUrl: e.target.value }))} />
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                <h2 className="text-sm font-semibold text-[#202a36] uppercase tracking-widest">{p.socialLinks || 'Social Links'}</h2>
                <div className="space-y-4">
                  <div>
                    <label className={labelCls}>{p.instagram || 'Instagram URL'}</label>
                    <input className={inputCls} value={form.instagram} onChange={e => setForm(f => ({ ...f, instagram: e.target.value }))} placeholder="https://instagram.com/..." />
                  </div>
                  <div>
                    <label className={labelCls}>{p.linkedin || 'LinkedIn URL'}</label>
                    <input className={inputCls} value={form.linkedin} onChange={e => setForm(f => ({ ...f, linkedin: e.target.value }))} placeholder="https://linkedin.com/..." />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                <h2 className="text-sm font-semibold text-[#202a36] uppercase tracking-widest">{p.showroomSections || 'Showroom Sections'}</h2>
                <p className="text-xs text-slate-500">{p.showroomSectionsHint || 'Toggle showroom visibility on each service page.'}</p>
                <div className="space-y-3">
                  {services.map(s => (
                    <label key={s} className="flex items-center justify-between cursor-pointer py-2 border-b border-slate-100 last:border-0">
                      <span className="text-sm font-medium text-slate-700 capitalize">{t.services?.items?.[s]?.label || s}</span>
                      <div className="relative">
                        <input type="checkbox" className="sr-only peer"
                          checked={form.showroomEnabled?.[s] ?? true}
                          onChange={e => setForm(f => ({ ...f, showroomEnabled: { ...f.showroomEnabled, [s]: e.target.checked } }))} />
                        <div className="w-11 h-6 bg-slate-200 rounded-full peer-checked:bg-[#4b6741] transition-colors cursor-pointer" />
                        <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform peer-checked:translate-x-5 shadow" />
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <button type="submit" disabled={!canSave}
                className="rounded-xl bg-[#4b6741] px-8 py-3 text-sm font-semibold text-white hover:bg-[#3d5535] transition disabled:opacity-60 cursor-pointer">
                {saving ? (p.saving || 'Saving...') : (p.saveSettings || 'Save Settings')}
              </button>
            </fieldset>
          </form>
        )}
      </div>
    </AdminLayout>
  )
}

export default AdminSiteSettings
