import { useState, useEffect, useRef, useCallback } from 'react'
import { editableText } from '../lib/localizedText'
import { nextOrder, orderInputValue } from '../lib/displayOrder'
import { toast } from 'react-toastify'
import api from '../lib/api'
import AdminLayout from '../components/AdminLayout'
import AutoGrowTextarea from '../components/AutoGrowTextarea'
import ImageCropModal from '../components/ImageCropModal'
import { applyShowroomCrop, emptyCrop } from '../lib/imageCrop'
import { imageCropLabels } from '../locales/imageCrop'
import { useLanguage } from '../contexts/LanguageContext'

const SERVICES = ['architecture', 'interior', 'construction', 'renovation']
const SERVICE_LABELS = { architecture: 'Architecture', interior: 'Interior Design', construction: 'Construction', renovation: 'Renovation' }
const UPLOAD_HINT = 'JPG, PNG, WEBP, GIF — max 10 MB · MP4, MOV, WEBM — max 100 MB'

const empty = { url: '', ...emptyCrop, title: '', caption: '', detailText: '', style: '', order: 0, visible: true }

// Soft guidance, not enforcement — the counter turns amber past these but the
// save is never blocked, because a caption's right length is an editorial
// judgement rather than a data constraint.
const CAPTION_WORDS = 15
const DETAIL_WORDS = 200

const wordCount = (value) => (value || '').trim().split(/\s+/).filter(Boolean).length

const isVideo = (url) => url && (url.includes('/video/') || /\.(mp4|mov|webm|avi)$/i.test(url))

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

// The existing API stores one record per photo or video. Reusing a title
// groups the records within a service without extending that API.
const projectHints = {
  tr: ['Projeye ekle', 'Yeni veya farklı bir başlık', 'Aynı hizmette, aynı başlıkla kaydedilen görseller tek projede görünür. Sıralamadaki ilk görünür kayıt kapak olur.'],
  en: ['Add to project', 'New or different title', 'Media with the same title in this service form one project. The first visible item in display order is its cover.'],
  de: ['Zu Projekt hinzufügen', 'Neuer oder anderer Titel', 'Medien mit demselben Titel in diesem Bereich bilden ein Projekt. Der erste sichtbare Eintrag wird zum Titelbild.'],
  es: ['Añadir al proyecto', 'Título nuevo o diferente', 'Los archivos con el mismo título en este servicio forman un proyecto. El primer elemento visible será la portada.'],
  ar: ['إضافة إلى مشروع', 'عنوان جديد أو مختلف', 'تظهر الوسائط ذات العنوان نفسه ضمن الخدمة في مشروع واحد. أول عنصر ظاهر بالترتيب هو الغلاف.'],
  ru: ['Добавить в проект', 'Новое или другое название', 'Материалы с одним названием в этом разделе образуют проект. Первый видимый материал станет обложкой.'],
  zh: ['添加到项目', '新标题或其他标题', '同一服务中标题相同的素材将归为一个项目。排序最前的可见素材将作为封面。'],
  ja: ['プロジェクトに追加', '新規または別のタイトル', '同じサービス内でタイトルが一致する素材は、ひとつのプロジェクトにまとまります。最初に表示される素材が表紙になります。'],
}

const AdminShowroom = () => {
  const { t, language } = useLanguage()
  const cropLabels = imageCropLabels(language)
  const p = t.adminPages?.showroom || {}
  const c = t.adminPages?.common || {}
  // A tab change or retry invalidates the previous cards immediately, even
  // when returning to the same service before the first request finishes.
  const [request, setRequest] = useState({ service: 'architecture' })
  const activeTab = request.service
  const [gallery, setGallery] = useState(null)
  const loading = gallery?.request !== request
  const failed = !loading && gallery.failed
  const images = loading || failed ? [] : gallery.images
  const reload = () => setRequest({ service: activeTab })
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [confirm, setConfirm] = useState(null)
  const [cropSession, setCropSession] = useState(null)
  const busy = saving || modal !== null || Boolean(confirm)
  const [projectLabel, newTitle, projectHelp] = projectHints[language] || projectHints.en
  const projectTitles = [...new Set(images
    .filter(item => item.serviceType === activeTab && item._id !== modal?._id)
    .map(item => editableText(item.title).trim().normalize('NFC')).filter(Boolean))]
  const editorVersion = useRef(0)
  const fileRef = useRef()

  useEffect(() => {
    return () => { if (cropSession?.file) URL.revokeObjectURL(cropSession.src) }
  }, [cropSession])

  useEffect(() => () => { editorVersion.current += 1 }, [])

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    api.get(`/showroom/${request.service}/all`, { signal, timeout: 15000 })
      .then(({ data }) => {
        if (signal.aborted) return
        if (data?.success !== true || !Array.isArray(data.images) ||
            !data.images.every(img => img?._id && img.serviceType === request.service && typeof img.url === 'string')) {
          throw new Error('Invalid showroom response')
        }
        setGallery({ request, images: data.images })
      })
      .catch(() => { if (!signal.aborted) setGallery({ request, failed: true }) })
    return () => controller.abort()
  }, [request])

  /*
   * A new image lands after every image already in this tab, rather than at 0
   * where it tied with the first one. `images` is reloaded per tab,
   * so it is already the right list to measure
   * against — each serviceType is its own ordered list on the public page.
   */
  const openCreate = () => { editorVersion.current += 1; setForm({ ...empty, serviceType: activeTab, order: nextOrder(images) }); setModal('create') }
  const openEdit = (img) => {
    editorVersion.current += 1
    // Wave 12A2 — caption is stored localized; show the admin their own
    // source text, not the object and not a machine translation of it.
    setForm({ url: img.url, cropUrl: img.cropUrl || '', width: img.width || 0, height: img.height || 0, cropWidth: img.cropWidth || 0, cropHeight: img.cropHeight || 0, title: editableText(img.title), caption: editableText(img.caption), detailText: editableText(img.detailText), style: img.style || '', order: img.order ?? 0, visible: img.visible ?? true })
    setModal(img)
  }

  // The single way out of the editor. X, Cancel and Escape all come through
  // here so none of them can drift into doing its own partial cleanup.
  const closeModal = useCallback(() => {
    editorVersion.current += 1
    setCropSession(null)
    setModal(null)
  }, [])

  // Escape closes the editor, matching what every other dialog on the web does.
  // Bound only while the editor is actually open, and torn down on close or
  // unmount so no listener outlives the modal.
  useEffect(() => {
    if (modal === null) return
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return
      // The delete confirmation renders on top; let it take its own Escape.
      if (confirm || cropSession) return
      // Bailing out mid-request would hide a save/upload that is still running.
      if (saving || uploading) return
      closeModal()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [modal, confirm, cropSession, saving, uploading, closeModal])

  const handleFileUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    e.target.value = ''
    if (uploading || saving) return
    if (file.type.startsWith('image/')) {
      setCropSession({ src: URL.createObjectURL(file), file })
      return
    }
    const version = editorVersion.current
    const fd = new FormData()
    fd.append('image', file)
    setUploading(true)
    try {
      const r = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      if (version !== editorVersion.current) return
      setForm(f => ({ ...f, ...emptyCrop, url: r.data.url }))
      toast.success('File uploaded')
    } catch {
      toast.error('Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleCropConfirm = async (blob, cropWidth, cropHeight, originalSize) => {
    const session = cropSession
    const version = editorVersion.current
    if (!session) return
    setUploading(true)
    try {
      const cropFd = new FormData()
      cropFd.append('image', blob, 'cropped.jpg')
      const originalFd = new FormData()
      if (session.file) originalFd.append('image', session.file)
      const [cropResult, originalResult] = await Promise.all([
        api.post('/upload', cropFd, { headers: { 'Content-Type': 'multipart/form-data' } }),
        session.file ? api.post('/upload', originalFd, { headers: { 'Content-Type': 'multipart/form-data' } }) : null,
      ])
      if (version !== editorVersion.current) return
      if (!cropResult.data.url || (session.file && !originalResult?.data.url)) throw new Error('Upload failed')
      setForm(f => applyShowroomCrop(f, {
        originalUrl: originalResult?.data.url,
        width: originalSize.width, height: originalSize.height,
        cropUrl: cropResult.data.url, cropWidth, cropHeight,
      }))
      setCropSession(null)
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (uploading || saving || cropSession) return
    if (!form.url.trim()) { toast.error('Please upload or paste a file URL'); return }
    setSaving(true)
    try {
      if (modal === 'create') {
        await api.post('/showroom', { ...form, serviceType: activeTab })
        toast.success('Added to showroom')
      } else {
        await api.put(`/showroom/${modal._id}`, form)
        toast.success('Updated')
      }
      closeModal()
      reload()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    } finally {
      setSaving(false)
    }
  }

  const askDelete = (img) => {
    setConfirm({
      message: 'Delete this showroom item? This cannot be undone.',
      onConfirm: async () => {
        setConfirm(null)
        setSaving(true)
        try {
          await api.delete(`/showroom/${img._id}`, { timeout: 20000 })
          setGallery(prev => ({ ...prev, images: prev.images.filter(x => x._id !== img._id) }))
          toast.success('Deleted')
        } catch {
          toast.error(c.failed || 'Failed')
          reload()
        } finally {
          setSaving(false)
        }
      },
    })
  }

  const toggleVisible = async (img) => {
    setSaving(true)
    try {
      // Do not overwrite another editor's caption or crop with an older copy.
      const { data } = await api.put(`/showroom/${img._id}`, { visible: !img.visible }, { timeout: 20000 })
      if (data?.success !== true || data.image?._id !== img._id || data.image.serviceType !== activeTab) {
        throw new Error('Invalid showroom update')
      }
      setGallery(prev => ({ ...prev, images: prev.images.map(x => x._id === img._id ? data.image : x) }))
    } catch {
      toast.error(c.failed || 'Failed')
      reload()
    } finally {
      setSaving(false)
    }
  }

  const inputCls = 'w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4b6741] bg-white'
  const labelCls = 'block text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1'

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 style={{ fontFamily: 'Cinzel, serif' }} className="text-2xl font-bold text-[#202a36]">{p.title || 'Showroom'}</h1>
            <p className="mt-1 text-sm text-slate-500">{p.subtitle || 'Manage showroom images and videos for each service page.'}</p>
          </div>
          <button onClick={openCreate} disabled={busy || loading || failed} className="disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 rounded-xl bg-[#4b6741] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3d5535] transition cursor-pointer">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            {p.addMedia || 'Add Media'}
          </button>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-slate-200">
          {SERVICES.map(s => (
            <button key={s} disabled={busy}
              onClick={() => { if (s !== activeTab) setRequest({ service: s }) }}
              className={`px-5 py-2.5 text-sm font-semibold rounded-t-xl transition cursor-pointer ${activeTab === s ? 'bg-[#4b6741] text-white' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'}`}>
              {p.tabs?.[s] || SERVICE_LABELS[s]}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-10">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#4b6741] border-t-transparent" />
          </div>
        ) : failed ? (
          <div role="alert" className="rounded-xl bg-white p-6 text-slate-700">
            <p>{t.errorBoundary.sectionFailed.replace('{section}', p.title || 'Showroom')}</p>
            <button type="button" className="mt-3 font-semibold text-[#4b6741] underline" onClick={reload}>
              {t.errorBoundary.retry}
            </button>
          </div>
        ) : images.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-200 p-12 text-center text-sm text-slate-400">
            {p.empty || `No media yet for ${SERVICE_LABELS[activeTab]}. Add your first showroom image or video.`}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {images.map(img => (
              <div key={img._id} className={`rounded-2xl border bg-white overflow-hidden shadow-sm ${!img.visible ? 'opacity-60' : ''}`}>
                <div className="relative aspect-video bg-slate-100">
                  {isVideo(img.url)
                    ? <video src={img.url} className="h-full w-full object-cover" muted playsInline />
                    : <img src={img.url} alt={editableText(img.caption)} className="h-full w-full object-cover" onError={e => { e.target.style.display = 'none' }} />}
                  {isVideo(img.url) && (
                    <div className="absolute top-2 left-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white tracking-wide">VIDEO</div>
                  )}
                </div>
                <div className="p-4">
                  {editableText(img.title) && <p className="truncate text-sm font-semibold text-[#202a36]">{editableText(img.title)}</p>}
                  {editableText(img.caption) && (
                    <p className={`truncate text-xs ${editableText(img.title) ? 'mt-0.5 text-slate-500' : 'font-semibold text-[#202a36]'}`}>
                      {editableText(img.caption)}
                    </p>
                  )}
                  {editableText(img.detailText) && <p className="mt-1 line-clamp-2 text-xs text-slate-500">{editableText(img.detailText)}</p>}
                  {img.style && <p className="text-xs text-[#4b6741] font-medium uppercase tracking-wide mt-0.5">{img.style}</p>}
                  <div className="mt-3 flex items-center gap-2 flex-wrap">
                    <button disabled={busy} onClick={() => toggleVisible(img)}
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold cursor-pointer transition ${img.visible ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-slate-700 text-white hover:bg-slate-600'}`}>
                      {img.visible ? (c.visible || 'Visible') : (c.hidden || 'Hidden')}
                    </button>
                    <span className="text-xs text-slate-400">{c.order || 'Order'}: {img.order}</span>
                    <button disabled={busy} onClick={() => openEdit(img)} className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer">{c.edit || 'Edit'}</button>
                    <button disabled={busy} onClick={() => askDelete(img)} className="rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-500 hover:bg-red-50 transition cursor-pointer">{c.delete || 'Delete'}</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modal !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          {/*
            This panel is the tallest form in the admin — upload box, media
            preview, two textareas, a live caption preview and the order/visible
            row. It used to be an unbounded div inside an `items-center` overlay
            that could not scroll, so once the content grew past the viewport it
            overflowed EQUALLY off the top and the bottom: the header (and its
            close button) went above y=0 and the footer below the fold, with no
            scrollbar anywhere to reach either. On a 1366x768 laptop that left
            the admin genuinely trapped in the editor.

            Bounded height + flex column is the same shape AdminUsers.jsx's
            permissions dialog already uses: header and footer are shrink-0, and
            only the field list between them scrolls. 90dvh rather than 90vh so
            mobile browser chrome is subtracted from the budget instead of
            hiding the footer behind it.
          */}
          <div className="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 style={{ fontFamily: 'Cinzel, serif' }} className="text-lg font-bold text-[#202a36]">
                {modal === 'create' ? (p.addMediaTitle || 'Add Media') : (p.editMediaTitle || 'Edit Media')}
              </h2>
              <button type="button" onClick={closeModal} aria-label={c.close || 'Close'} title={c.close || 'Close'} className="text-slate-400 hover:text-slate-700 transition cursor-pointer">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
              {/* min-h-0 is what actually lets this shrink below its content
                  height — without it the flex child refuses to shrink and the
                  overflow-y-auto never engages. */}
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-6 py-5">

                <div>
                  <label className={labelCls}>{p.uploadLabel || 'Upload Image or Video'}</label>
                  <div
                    onClick={() => fileRef.current.click()}
                    className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 py-6 cursor-pointer hover:border-[#4b6741] hover:bg-slate-50 transition"
                  >
                    {uploading ? (
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#4b6741] border-t-transparent" />
                    ) : (
                      <svg className="h-8 w-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                      </svg>
                    )}
                    <p className="text-sm font-medium text-slate-500">{uploading ? (c.uploading || 'Uploading…') : (p.clickToUpload || 'Click to upload')}</p>
                    <p className="text-[10px] text-slate-400 text-center px-4">{UPLOAD_HINT}</p>
                  </div>
                  <input ref={fileRef} type="file" accept="image/*,video/*" disabled={uploading || saving} className="hidden" onChange={handleFileUpload} />
                </div>

                {form.url && (
                  <div className="relative rounded-xl overflow-hidden aspect-video bg-slate-100">
                    {isVideo(form.url)
                      ? <video src={form.url} className="h-full w-full object-cover" muted playsInline />
                      : <img src={form.url} alt="" className="h-full w-full object-cover" />}
                    <button type="button" disabled={uploading || saving} onClick={() => setForm(f => ({ ...f, ...emptyCrop, url: '' }))}
                      className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white text-xs cursor-pointer">✕</button>
                  </div>
                )}

                {form.url && !isVideo(form.url) && (
                  <div className="space-y-2">
                    {form.cropUrl && <img src={form.cropUrl} alt={cropLabels.title} className="max-h-40 w-full rounded-xl object-contain" />}
                    <div className="flex flex-wrap gap-2">
                      <button type="button" disabled={uploading || saving} onClick={() => setCropSession({ src: form.url, file: null })} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">{cropLabels.edit}</button>
                      {form.cropUrl && <button type="button" disabled={uploading || saving} onClick={() => setForm(f => ({ ...f, cropUrl: '', cropWidth: 0, cropHeight: 0 }))} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">{cropLabels.remove}</button>}
                    </div>
                  </div>
                )}

                <div>
                  <label className={labelCls}>{p.orPasteUrl || 'Or paste URL'}</label>
                  <input className={inputCls} disabled={uploading || saving} value={form.url} onChange={e => setForm(f => ({ ...f, ...emptyCrop, url: e.target.value }))} placeholder="https://res.cloudinary.com/..." />
                </div>

                {activeTab !== 'construction' && (
                  <div className="rounded-lg bg-slate-50 p-3">
                    {projectTitles.length > 0 && (
                      <label>
                        <span className={labelCls}>{projectLabel}</span>
                        <select className={inputCls} disabled={uploading || saving}
                          value={projectTitles.includes(form.title) ? form.title : ''}
                          onChange={e => {
                            const title = e.currentTarget.value
                            setForm(current => ({ ...current, title }))
                          }}>
                          <option value="">{newTitle}</option>
                          {projectTitles.map(title => <option value={title} key={title}>{title}</option>)}
                        </select>
                      </label>
                    )}
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{projectHelp}</p>
                  </div>
                )}

                <div>
                  <label className={labelCls}>{p.titleLabel || 'Title (optional)'}</label>
                  <input
                    className={inputCls}
                    value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="e.g. Bosphorus Villa"
                  />
                  <p className="mt-1 text-[10px] text-slate-400">
                    {p.titleHint || 'Heading shown when a visitor expands this media — separate from the caption below.'}
                  </p>
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <label className={labelCls}>{p.caption || 'Caption (optional)'}</label>
                    <span className={`text-[10px] ${wordCount(form.caption) > CAPTION_WORDS ? 'text-amber-600 font-semibold' : 'text-slate-400'}`}>
                      {wordCount(form.caption)}/{CAPTION_WORDS} {p.words || 'words'}
                    </span>
                  </div>
                  {/* minRows matches the rows={2} this field already had, so the
                      starting size is unchanged — only the growing is new. */}
                  <AutoGrowTextarea
                    minRows={2}
                    className={inputCls}
                    value={form.caption}
                    onChange={e => setForm(f => ({ ...f, caption: e.target.value }))}
                    placeholder="e.g. Bosphorus Villa — 2024, a full renovation completed in six months"
                  />
                  <p className="mt-1 text-[10px] text-slate-400">
                    {p.captionHint || 'Shown in a small box below the media on the public page. It grows with how much you write.'}
                  </p>

                  {/* Live preview of the public caption box, so the admin can see
                      the short-label vs sentence styling before saving. */}
                  {form.caption.trim() && (
                    <div className="mt-2">
                      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                        {p.previewLabel || 'Preview on public page'}
                      </p>
                      <div className="rounded-lg px-3 py-2" style={{ background: '#C9A35A' }}>
                        <p
                          className={`break-words ${wordCount(form.caption) > 8 ? 'text-xs leading-relaxed' : 'text-xs uppercase tracking-wider'}`}
                          style={{ color: wordCount(form.caption) > 8 ? 'rgba(255,255,255,0.88)' : '#FFFFFF' }}
                        >
                          {form.caption}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className={labelCls}>{p.detailText || 'Detail Text (optional)'}</label>
                    <span className={`text-[10px] ${wordCount(form.detailText) > DETAIL_WORDS ? 'text-amber-600 font-semibold' : 'text-slate-400'}`}>
                      {wordCount(form.detailText)}/{DETAIL_WORDS} {p.words || 'words'}
                    </span>
                  </div>
                  {/* Ceiling at 20 rows: this is the long-form field, and without a
                      limit a few hundred words would push Save out of the modal. */}
                  <AutoGrowTextarea
                    minRows={5}
                    maxRows={20}
                    className={inputCls}
                    value={form.detailText}
                    onChange={e => setForm(f => ({ ...f, detailText: e.target.value }))}
                    placeholder="Longer description shown when a visitor expands this image or video..."
                  />
                  <p className="mt-1 text-[10px] text-slate-400">
                    {p.detailHint || 'Fill this in and expanding the media on the public page shows it larger with this text beside it. Leave blank for a simple full-size view.'}
                  </p>
                </div>

                {activeTab === 'interior' && (
                  <div>
                    <label className={labelCls}>{p.designStyle || 'Design Style (optional)'}</label>
                    <select className={inputCls} value={form.style} onChange={e => setForm(f => ({ ...f, style: e.target.value }))}>
                      <option value="">{p.allStyles || 'All Styles'}</option>
                      <option value="contemporary">{p.contemporary || 'Contemporary'}</option>
                      <option value="warm">{p.warmModern || 'Warm Modern'}</option>
                      <option value="coastal">{p.coastal || 'Coastal'}</option>
                      <option value="classic">{p.classic || 'Classic'}</option>
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>{p.orderLabel || 'Display Order'}</label>
                    <input type="number" className={inputCls} value={form.order} onChange={e => setForm(f => ({ ...f, order: orderInputValue(e.target.value) }))} min={0} />
                  </div>
                  <div className="flex flex-col">
                    <label className={labelCls}>{c.visible || 'Visible'}</label>
                    <label className="flex items-center gap-2 mt-2 cursor-pointer">
                      <input type="checkbox" className="h-4 w-4 accent-[#4b6741]" checked={form.visible} onChange={e => setForm(f => ({ ...f, visible: e.target.checked }))} />
                      <span className="text-sm text-slate-600">{p.showOnPage || 'Show on page'}</span>
                    </label>
                  </div>
                </div>

              </div>

              {/* Outside the scroll container on purpose: Save and Cancel stay
                  on screen no matter how far down the form the admin is. */}
              <div className="flex shrink-0 justify-end gap-3 border-t border-slate-100 bg-white px-6 py-4">
                <button type="button" onClick={closeModal} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer">{c.cancel || 'Cancel'}</button>
                <button type="submit" disabled={saving || uploading} className="rounded-xl bg-[#4b6741] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3d5535] transition disabled:opacity-60 cursor-pointer">
                  {saving ? (c.saving || 'Saving…') : modal === 'create' ? (p.addToShowroom || 'Add to Showroom') : (c.save || 'Save Changes')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {cropSession && <ImageCropModal imageSrc={cropSession.src} onCancel={() => setCropSession(null)} onConfirm={handleCropConfirm} />}
      {confirm && <ConfirmModal message={confirm.message} onConfirm={confirm.onConfirm} onCancel={() => setConfirm(null)} cancelLabel={t.common?.cancel} confirmLabel={t.common?.delete} />}
    </AdminLayout>
  )
}

export default AdminShowroom
