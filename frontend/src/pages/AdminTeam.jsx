import { useState, useEffect, useRef } from 'react'
import { editableText } from '../lib/localizedText'
import { companyPeople, companyValues } from '../lib/companyProfiles.js'
import { linkedWorkId, projectImageLink } from '../lib/memberLinks.js'
import { useProfileProjects } from './useProfileProjects'
import { nextOrder, orderInputValue } from '../lib/displayOrder'
import { toast } from 'react-toastify'
import api from '../lib/api'
import useTeamMembers from '../lib/useTeamMembers.js'
import AdminLayout from '../components/AdminLayout'
import AutoGrowTextarea from '../components/AutoGrowTextarea'
import ImageCropModal from '../components/ImageCropModal'
import TeamWorkEditor from '../components/TeamWorkEditor'
import { editableWorkSections, newWorkId, DOCUMENT_ACCEPT } from '../lib/teamWork'
import { teamWorkLabels } from '../locales/teamWork'
import { imageCropLabels } from '../locales/imageCrop'
import { useLanguage } from '../contexts/LanguageContext'

const empty = { name: '', role: '', bio: '', photo: '', secondaryPhoto: '', longBio: '', workImages: [], workSections: [], workFiles: [], photoCropUrl: '', secondaryPhotoCropUrl: '', order: 0, visible: true }

// Module scope so the rich-profile field components below share exactly these.
const inputCls = 'w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4b6741] bg-white'
const labelCls = 'block text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1'

/*
 * Single-image field, transplanted from the donor's AdminTeam.
 *
 * Uploads through the /api/upload route AdminShowroom and AdminPartners
 * already use — same endpoint, same `image` form field, no new storage
 * architecture. The text input is kept alongside so an already-hosted URL
 * can still be pasted, which is how CURRENT's photo field worked before.
 */
const MAX_WORK_IMAGES = 24

const ImageUploadField = ({ label, hint, value, onChange, aspect = 'aspect-square', p = {}, cropValue, onCrop, onCropChange, onBusy }) => {
  const [uploading, setUploading] = useState(false)
  const { language } = useLanguage()
  const cropLabels = imageCropLabels(language)

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    onBusy?.(true)
    try {
      const fd = new FormData()
      fd.append('image', file)
      const r = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      onChange(r.data.url)
      toast.success(p.uploaded || 'Uploaded')
    } catch {
      toast.error(p.uploadFailed || 'Upload failed')
    } finally {
      setUploading(false)
      onBusy?.(false)
      e.target.value = ''
    }
  }

  return (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="flex items-center gap-3">
        <div className={`relative flex ${aspect} w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50`}>
          {value ? (
            <>
              <img key={cropValue || value} src={cropValue || value} alt="" className="h-full w-full object-cover" onError={e => { e.currentTarget.style.display = 'none' }} />
              <button
                type="button"
                onClick={() => onChange('')}
                aria-label={p.removeImage || 'Remove image'}
                className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] text-white cursor-pointer"
              >
                ✕
              </button>
            </>
          ) : (
            <span className="px-1 text-center text-[10px] text-slate-400">{p.noImage || 'No image'}</span>
          )}
        </div>
        <label className="flex flex-1 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-slate-300 py-4 text-xs font-medium text-slate-500 transition hover:border-[#4b6741] hover:text-[#4b6741]">
          {uploading ? (p.uploading || 'Uploading…') : (p.clickToUpload || 'Click to upload')}
          <input type="file" accept="image/*" onChange={handleFile} className="hidden" disabled={uploading} />
        </label>
      </div>
      <input
        className={`${inputCls} mt-2`}
        value={value || ''}
        onChange={e => onChange(e.target.value)}
        placeholder="https://…"
      />
      {value && <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" onClick={() => onCrop(value)} className="rounded-lg border px-3 py-2 text-xs">{cropLabels.edit}</button>
        {cropValue && <button type="button" onClick={() => onCropChange('')} className="rounded-lg border px-3 py-2 text-xs">{cropLabels.remove}</button>}
      </div>}
      {hint && <p className="mt-1 text-[10px] text-slate-400">{hint}</p>}
    </div>
  )
}

// "Their Work" gallery — add several images at once, remove any of them.
const WorkGalleryField = ({ images, onChange, p = {}, max = MAX_WORK_IMAGES, onBusy }) => {
  const [uploading, setUploading] = useState(false)
  const list = Array.isArray(images) ? images : []
  const full = list.length >= max

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return

    // The server caps the array too; stopping here means the admin is told
    // now rather than by a rejected save after uploading twenty files.
    const room = max - list.length
    if (room <= 0) {
      toast.error((p.galleryFull || 'At most {n} images').replace('{n}', max))
      e.target.value = ''
      return
    }

    setUploading(true)
    onBusy?.(true)
    try {
      const uploaded = []
      for (const file of files.slice(0, room)) {
        const fd = new FormData()
        fd.append('image', file)
        const r = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        uploaded.push(r.data.url)
      }
      onChange([...list, ...uploaded])
      toast.success((p.imagesAdded || '{n} image(s) added').replace('{n}', uploaded.length))
    } catch {
      toast.error(p.uploadFailed || 'Upload failed')
    } finally {
      setUploading(false)
      onBusy?.(false)
      e.target.value = ''
    }
  }

  return (
    <div>
      <label className={labelCls}>{p.workGallery || 'Their Work — Gallery (optional)'}</label>
      <p className="mb-2 text-[10px] text-slate-400">
        {p.workGalleryHint || 'Shown under "Their Work" when a visitor opens this person\'s profile.'}
      </p>
      <div className="flex flex-wrap gap-3">
        {list.map((url, i) => (
          <div key={`${url}-${i}`} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200">
            <img src={url} alt="" className="h-full w-full object-cover" onError={e => { e.currentTarget.style.display = 'none' }} />
            <button
              type="button"
              onClick={() => onChange(list.filter((_, j) => j !== i))}
              aria-label={p.removeImage || 'Remove image'}
              className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] text-white cursor-pointer"
            >
              ✕
            </button>
          </div>
        ))}
        {!full && (
          <label className="flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-slate-300 text-slate-400 transition hover:border-[#4b6741] hover:text-[#4b6741]">
            {uploading
              ? <span className="text-[10px]">…</span>
              : <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" /></svg>}
            <input type="file" accept="image/*" multiple onChange={handleFiles} className="hidden" disabled={uploading} />
          </label>
        )}
      </div>
      <p className="mt-1 text-[10px] text-slate-400">{list.length}/{max}</p>
    </div>
  )
}
/*
 * Labels are passed in rather than read from a hook here: this is a module-level
 * component defined outside AdminShowroom/AdminTeam, so it has no access to the
 * language context of the page rendering it. Both fall back to English, matching
 * how every other label on these screens degrades when a key is missing.
 */
const ConfirmModal = ({ message, onConfirm, onCancel, cancelLabel, confirmLabel }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
    <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
        <svg className="h-6 w-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <p className="text-sm text-slate-700 leading-relaxed">{message}</p>
      <div className="mt-5 flex gap-3">
        <button onClick={onCancel} className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer">{cancelLabel || 'Cancel'}</button>
        <button onClick={onConfirm} className="flex-1 rounded-xl bg-red-500 py-2.5 text-sm font-semibold text-white hover:bg-red-600 transition cursor-pointer">{confirmLabel || 'Delete'}</button>
      </div>
    </div>
  </div>
)

// A selection is a reference to an already published project. It shares
// the API's existing 24-image budget with manually uploaded legacy media.
function ProjectPicker({ images, onChange, busy }) {
  const { language, t } = useLanguage()
  const copy = companyValues(language)
  const projects = useProfileProjects(true)
  const selectable = projects.filter(projectImageLink)
  const links = images.filter(linkedWorkId)
  const orphans = links.filter(url => !selectable.some(work => work.slides.some(slide => slide._id === linkedWorkId(url))))
  function toggle(project) {
    const ids = new Set(project.slides.map(slide => slide._id))
    const other = images.filter(url => !ids.has(linkedWorkId(url)))
    if (other.length < images.length) onChange(other)
    else if (other.length < MAX_WORK_IMAGES) onChange([...other, projectImageLink(project)])
  }

  return (
    <details className="my-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <summary className="cursor-pointer text-sm font-semibold text-slate-700">{copy.link} · {links.length}</summary>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {selectable.map(project => {
          const checked = project.slides.some(slide => links.some(url => linkedWorkId(url) === slide._id))
          return (
            <label key={project._id} className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white p-2 text-xs">
              <input type="checkbox" disabled={busy || (!checked && images.length >= MAX_WORK_IMAGES)} checked={checked} onChange={() => toggle(project)} />
              <img className="h-10 w-10 rounded object-cover" alt="" loading="lazy" src={project.slides.find(s => !s.video).url} />
              <span className="min-w-0 break-words">{project.title}</span>
            </label>
          )
        })}
        {orphans.map((url, index) => (
          <button type="button" className="break-words rounded bg-white p-2 text-xs text-slate-600" key={url}
            onClick={() => onChange(images.filter(entry => entry !== url))}>
            {copy.hidden} · {index + 1} ×
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-500">{!selectable.length && (t.common?.noImagesYet || copy.hidden)} {images.length}/{MAX_WORK_IMAGES}</p>
    </details>
  )
}

const AdminTeam = () => {
  const { t, language } = useLanguage()
  const workLabels = teamWorkLabels(language)
  const copy = companyValues(language)
  const p = t.adminPages?.team || {}
  const c = t.adminPages?.common || {}
  const { members, setMembers, loading, failed, retry } = useTeamMembers({ admin: true })
  const templates = companyPeople(language).filter(person =>
    !members.some(m => (m.name || '').trim().toLocaleLowerCase('tr') === person.name.toLocaleLowerCase('tr'))
  )
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(empty)
  const suggestion = modal && modal !== 'create' && form.name === modal.name
    ? companyPeople(language).find(person => person.name === modal.name)
    : null
  const [saving, setSaving] = useState(false)
  const [confirm, setConfirm] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [cropSession, setCropSession] = useState(null)
  const editorVersion = useRef(0)
  const priorRole = useRef('')
  const busy = saving || uploading || Boolean(cropSession)
  useEffect(() => () => { editorVersion.current += 1 }, [])
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape' && !busy) setModal(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [busy])

  const updateWorkImage = (target, patch) => setForm(current => ({ ...current, workSections: current.workSections.map(section => section._id === target.sectionId
    ? { ...section, items: section.items.map(item => item._id === target.itemId ? { ...item, ...patch } : item) } : section) }))

  const uploadWorkFile = async (file, target) => {
    if (busy) return
    const fileType = file.name.split('.').pop().toLowerCase()
    if (target.document && (!DOCUMENT_ACCEPT.split(',').includes('.' + fileType) || file.size > 10 * 1024 * 1024)) { toast.error(workLabels.invalidFile); return }
    const version = editorVersion.current
    setUploading(true)
    try {
      const fd = new FormData(); fd.append('image', file)
      const result = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      if (version !== editorVersion.current) return
      if (!result.data.url) throw new Error('Upload failed')
      if (target.document) setForm(current => ({ ...current, workFiles: [...current.workFiles, { _id: newWorkId(), url: result.data.url, name: file.name.slice(0, 200), fileType }] }))
      else updateWorkImage(target, { url: result.data.url, cropUrl: '', width: 0, height: 0 })
    } catch { toast.error(workLabels.failed) } finally { setUploading(false) }
  }

  const confirmCrop = async (blob, width, height) => {
    const session = cropSession
    const version = editorVersion.current
    const fd = new FormData(); fd.append('image', blob, 'cropped.jpg')
    const result = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
    if (version !== editorVersion.current) return
    if (!result.data.url) throw new Error('Upload failed')
    if (session.target.field) setForm(current => ({ ...current, [session.target.field]: result.data.url }))
    else updateWorkImage(session.target, { cropUrl: result.data.url, width, height })
    setCropSession(null)
  }

  const openCreate = () => { editorVersion.current += 1; priorRole.current = ''; setForm({ ...empty, order: nextOrder(members) }); setModal('create') }
  /*
   * Wave 12A2 — role and bio are stored localized, so the form shows the
   * admin their OWN source-language text rather than the raw object (which
   * would render "[object Object]" and be saved back over real content).
   *
   * Sending a plain string is also the signal that the field was edited; an
   * unchanged one is detected server-side and costs no translation quota.
   */
  const openEdit = (m) => { editorVersion.current += 1; priorRole.current = ''; setForm({ name: m.name, role: editableText(m.role), bio: editableText(m.bio), photo: m.photo || '', secondaryPhoto: m.secondaryPhoto || '', longBio: editableText(m.longBio), workImages: m.workImages || [], workSections: editableWorkSections(m.workSections), workFiles: (m.workFiles || []).map(file => ({ ...file, _id: file._id || newWorkId() })), photoCropUrl: m.photoCropUrl || '', secondaryPhotoCropUrl: m.secondaryPhotoCropUrl || '', order: m.order ?? 0, visible: m.visible ?? true }); setModal(m) }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (busy || loading || failed) return
    if (!form.name.trim() || !form.role.trim()) { toast.error('Name and role are required'); return }
    setSaving(true)
    try {
      if (modal === 'create') {
        const r = await api.post('/team', form)
        setMembers(prev => [...prev, r.data.member])
        toast.success('Member added')
      } else {
        const r = await api.put(`/team/${modal._id}`, form)
        setMembers(prev => prev.map(m => m._id === modal._id ? r.data.member : m))
        toast.success('Member updated')
      }
      setModal(null)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    } finally {
      setSaving(false)
    }
  }

  const askDelete = (m) => {
    setConfirm({
      message: `Delete ${m.name} from the team? This cannot be undone.`,
      onConfirm: async () => {
        setConfirm(null)
        try {
          await api.delete(`/team/${m._id}`)
          setMembers(prev => prev.filter(x => x._id !== m._id))
          toast.success('Member deleted')
        } catch (err) {
          toast.error(err.response?.data?.message || 'Failed')
        }
      },
    })
  }


  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 style={{ fontFamily: 'Cinzel, serif' }} className="text-2xl font-bold text-[#202a36]">{p.title || 'Team Members'}</h1>
            <p className="mt-1 text-sm text-slate-500">{p.subtitle || 'Manage the people shown on the Our Team page.'}</p>
          </div>
          <button onClick={openCreate} disabled={loading || failed} className="disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 rounded-xl bg-[#4b6741] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3d5535] transition cursor-pointer">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            {p.addMember || 'Add Member'}
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-10"><div className="h-10 w-10 animate-spin rounded-full border-4 border-[#4b6741] border-t-transparent" /></div>
        ) : failed ? (
          <div role="alert" className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-700">
            <p>{workLabels.loadError}</p>
            <button type="button" onClick={retry} className="mt-3 rounded-lg border px-4 py-2 cursor-pointer">
              {workLabels.retry}
            </button>
          </div>
        ) : members.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-200 p-12 text-center text-sm text-slate-400">
            {p.empty || 'No team members yet. Add your first member.'}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {members.map(m => (
              <div key={m._id} className={`rounded-2xl border bg-white p-5 shadow-sm flex gap-4 ${!m.visible ? 'opacity-60' : ''}`}>
                <div className="shrink-0">
                  {m.photo ? (
                    <img src={m.photo} alt={m.name} className="h-14 w-14 rounded-full object-cover" />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#202a36] text-lg font-bold text-white" style={{ fontFamily: 'Cinzel, serif' }}>
                      {m.name?.[0]?.toUpperCase() || 'V'}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[#202a36] truncate">{m.name}</p>
                  {editableText(m.role) !== 'Varlı Kent' && (
                    <p className="text-xs text-[#4b6741] font-medium uppercase tracking-wide mt-0.5">{editableText(m.role)}</p>
                  )}
                  {editableText(m.bio) && <p className="text-xs text-slate-500 mt-1 line-clamp-2">{editableText(m.bio)}</p>}
                  <div className="mt-3 flex items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${m.visible ? 'bg-green-100 text-green-700' : 'bg-slate-700 text-white'}`}>
                      {m.visible ? (c.visible || 'Visible') : (c.hidden || 'Hidden')}
                    </span>
                    <button onClick={() => openEdit(m)} className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer">
                      {c.edit || 'Edit'}
                    </button>
                    <button onClick={() => askDelete(m)} className="rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-500 hover:bg-red-50 transition cursor-pointer">
                      {c.delete || 'Delete'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modal !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 style={{ fontFamily: 'Cinzel, serif' }} className="text-lg font-bold text-[#202a36]">
                {modal === 'create' ? (p.addMemberTitle || 'Add Team Member') : (p.editMemberTitle || 'Edit Member')}
              </h2>
              <button type="button" disabled={busy} aria-label={c.close || 'Close'} onClick={() => setModal(null)} className="text-slate-400 hover:text-slate-700 transition cursor-pointer">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
              {/* A normal div owns flex scrolling; fieldset has special intrinsic sizing. */}
              <div data-testid="team-modal-body" className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain">
              <fieldset disabled={busy} className="min-w-0 space-y-4 px-6 py-5">
              {modal === 'create' && !form.name && !form.role && !form.bio && templates.length > 0 && (
                <label className={labelCls}>
                  {copy.shortcuts}
                  <select className={inputCls} value="" onChange={e => {
                    const person = templates.find(template => template.name === e.target.value)
                    if (person) setForm(current => ({ ...current, ...person, role: person.role || 'Varlı Kent' }))
                  }}>
                    <option value="">—</option>
                    {templates.map(person => <option key={person.name}>{person.name}</option>)}
                  </select>
                </label>
              )}
              <div>
                <label className={labelCls}>{p.fullName || 'Full Name'}</label>
                <input className={inputCls} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Ahmet Yilmaz" />
              </div>
              <div>
                <label className={labelCls}>{p.roleTitle || 'Title / Role'}</label>
                <input className={inputCls} disabled={form.role === 'Varlı Kent'} value={form.role === 'Varlı Kent' ? '' : form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} />
                <label className="mt-2 flex gap-2 text-xs text-slate-600">
                  <input type="checkbox" checked={form.role === 'Varlı Kent'} onChange={e => {
                    const hidden = e.target.checked
                    if (hidden) priorRole.current = form.role
                    const role = hidden ? 'Varlı Kent' : priorRole.current
                    setForm(f => ({ ...f, role }))
                  }} />
                  {copy.noRole}
                </label>
                {suggestion?.role && form.role !== 'Varlı Kent' && form.role !== suggestion.role && (
                  <button type="button" className="mt-2 text-start text-xs text-[#4b6741] underline cursor-pointer"
                    onClick={() => setForm(f => ({ ...f, role: suggestion.role }))}>
                    {workLabels.useSuggestion} · {suggestion.role}
                  </button>
                )}
              </div>
              <div>
                <label className={labelCls}>{p.bio || 'Bio'}</label>
                {/* minRows={3} keeps the size this field already had. The drop uses
                    2 here, but this step is about growing, not resizing. */}
                <AutoGrowTextarea minRows={3} className={inputCls} value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} placeholder="Short biography..." />
                {suggestion?.bio && !form.bio && (
                  <button type="button" className="mt-2 text-start text-xs text-[#4b6741] underline cursor-pointer"
                    onClick={() => setForm(f => ({ ...f, bio: suggestion.bio }))}>
                    {workLabels.useSuggestion} · {p.bio || 'Bio'}
                  </button>
                )}
              </div>
              <ImageUploadField
                label={p.photoUrl || 'Photo (grid thumbnail)'}
                value={form.photo}
                onChange={url => setForm(f => ({ ...f, photo: url, photoCropUrl: '' }))}
                cropValue={form.photoCropUrl}
                onCrop={src => setCropSession({ src, target: { field: 'photoCropUrl' } })}
                onCropChange={photoCropUrl => setForm(f => ({ ...f, photoCropUrl }))}
                onBusy={setUploading}
                aspect="aspect-square"
                p={p}
              />

              <div className="border-t border-slate-100 pt-5">
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                  {p.profileSectionLabel || 'Profile — shown when a visitor clicks this person'}
                </p>

                <ImageUploadField
                  label={p.profilePhoto || 'Profile Photo (optional)'}
                  hint={p.profilePhotoHint || 'A separate, larger image for the expanded profile. Falls back to the grid photo if left blank.'}
                  value={form.secondaryPhoto}
                  onChange={url => setForm(f => ({ ...f, secondaryPhoto: url, secondaryPhotoCropUrl: '' }))}
                  cropValue={form.secondaryPhotoCropUrl}
                  onCrop={src => setCropSession({ src, target: { field: 'secondaryPhotoCropUrl' } })}
                  onCropChange={secondaryPhotoCropUrl => setForm(f => ({ ...f, secondaryPhotoCropUrl }))}
                  onBusy={setUploading}
                  aspect="aspect-[3/4]"
                  p={p}
                />

                <div className="mt-4">
                  <label className={labelCls}>{p.detailedInfo || 'Detailed Info (optional)'}</label>
                  <AutoGrowTextarea
                    minRows={5}
                    maxRows={20}
                    className={inputCls}
                    value={form.longBio}
                    onChange={e => setForm(f => ({ ...f, longBio: e.target.value }))}
                    placeholder={p.detailedInfoPlaceholder || 'Full background, experience, and more about this person...'}
                  />
                  <p className="mt-1 text-[10px] text-slate-400">
                    {p.detailedInfoHint || 'Shown in the "About" tab of the expanded profile. Falls back to the short bio if left blank.'}
                  </p>
                </div>

                <div className="mt-4">
                  <ProjectPicker images={form.workImages} busy={busy} onChange={workImages => setForm(f => ({ ...f, workImages }))} />
                  <TeamWorkEditor sections={form.workSections} files={form.workFiles} busy={busy}
                    onChange={workSections => setForm(f => ({ ...f, workSections: workSections.map((section, order) => ({ ...section, order })) }))}
                    onFilesChange={workFiles => setForm(f => ({ ...f, workFiles }))}
                    onUpload={uploadWorkFile} onCrop={(src, target) => setCropSession({ src, target })} />
                  {form.workImages.some(url => !linkedWorkId(url)) && (
                    <WorkGalleryField images={form.workImages.filter(url => !linkedWorkId(url))}
                      onChange={imgs => setForm(f => ({ ...f, workImages: [...imgs, ...f.workImages.filter(linkedWorkId)] }))}
                      max={MAX_WORK_IMAGES - form.workImages.filter(linkedWorkId).length} p={p} onBusy={setUploading} />
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>{c.order || 'Display Order'}</label>
                  <input type="number" className={inputCls} value={form.order} onChange={e => setForm(f => ({ ...f, order: orderInputValue(e.target.value) }))} min={0} />
                </div>
                <div className="flex flex-col">
                  <label className={labelCls}>{c.visible || 'Visible'}</label>
                  <label className="flex items-center gap-2 mt-2 cursor-pointer">
                    <input type="checkbox" className="h-4 w-4 accent-[#4b6741]" checked={form.visible} onChange={e => setForm(f => ({ ...f, visible: e.target.checked }))} />
                    <span className="text-sm text-slate-600">{p.showOnPage || 'Show on team page'}</span>
                  </label>
                </div>
              </div>
              </fieldset>
              </div>
              <div className="flex shrink-0 justify-end gap-3 border-t border-slate-100 px-6 py-4">
                <button type="button" disabled={busy} onClick={() => setModal(null)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer">
                  {c.cancel || 'Cancel'}
                </button>
                <button type="submit" disabled={busy} className="rounded-xl bg-[#4b6741] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3d5535] transition disabled:opacity-60 cursor-pointer">
                  {saving ? (c.saving || 'Saving...') : modal === 'create' ? (p.addMemberBtn || 'Add Member') : (p.saveChanges || 'Save Changes')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {cropSession && <ImageCropModal imageSrc={cropSession.src} onCancel={() => setCropSession(null)} onConfirm={confirmCrop} />}
      {confirm && <ConfirmModal message={confirm.message} onConfirm={confirm.onConfirm} onCancel={() => setConfirm(null)} cancelLabel={t.common?.cancel} confirmLabel={t.common?.delete} />}
    </AdminLayout>
  )
}

export default AdminTeam
