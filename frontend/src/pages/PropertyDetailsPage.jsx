import { contactOptions, deliveryUncertain, deliveryNotice } from '../lib/contactDelivery.js'
import { useState, useEffect, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import api from '../lib/api'
import { useFavourites } from '../contexts/FavouritesContext'
import PropertyCard from '../components/PropertyCard'
import { formatPrice } from '../lib/formatPrice'
import ListingDisclosure from '../components/ListingDisclosure'
import DataNotice from '../components/DataNotice'
import { useLanguage } from '../contexts/LanguageContext'
import { localizedText } from '../lib/localizedText'
import { propertyTypeLabel, listingTypeLabel, propertyStatusLabel, propertyForDisplay } from '../lib/enumLabels'
import { SinglePropertyMap, isPubliclyMappable, isApproximateLocation } from '../components/PropertyMapView'
import useSeo from '../lib/useSeo'
import { SITE_URL } from '../lib/serviceMeta.js'
import { buildPropertyJsonLd } from '../lib/propertyJsonLd'
import { C } from '../contexts/ThemeContext'

const isVideoUrl = (url = '') => /\/video\/|\.(mp4|mov|webm|avi)(?:[?#]|$)/i.test(url)

/*
 * Present, NOT truthy.
 *
 * The donor page filters its spec rows with `.filter(([, v]) => v)`, which
 * silently drops every legitimate zero: floor 0 is the ground floor, and a
 * stored 0 for any of these is a fact somebody entered on purpose. Absence is
 * the only thing that should hide a row.
 */
const isPresent = (value) => value !== undefined && value !== null && value !== ''

/*
 * Spec rows, grouped rather than poured into one long list. Each group hides
 * itself when it has nothing to show, so a minimal legacy listing renders no
 * empty headings.
 */
const SPEC_GROUPS = [
  ['sizeLayout', ['rooms', 'netSqm', 'openAreaSqm', 'floor', 'floorLocation', 'totalFloors']],
  ['buildingDetails', ['buildingAge', 'heating', 'parking', 'kitchenType', 'coefficient']],
  ['legalUsage', ['usageStatus', 'titleDeedStatus']],
]

/*
 * Fields whose stored value is a canonical English enum with a translated
 * display label. Everything else renders its stored value verbatim: rooms,
 * heating, parking and buildingAge are CURRENT vocabularies that PropertiesPage
 * already shows canonically, and inventing a second, translated vocabulary for
 * them here would let the two drift apart.
 */
const ENUM_LABEL_MAPS = {
  floorLocation: 'floorLocationOptions',
  kitchenType: 'kitchenOptions',
  usageStatus: 'usageStatusOptions',
  titleDeedStatus: 'titleDeedOptions',
}

const SQM_FIELDS = new Set(['netSqm', 'openAreaSqm'])

/*
 * Amenities are a POSITIVE list: only `=== true` is rendered.
 *
 * This is the public half of the data-integrity work in 10B1 and 10B2. An
 * amenity nobody has ever recorded is `undefined`, and one an admin explicitly
 * denied is `false` — neither may appear, because a visitor cannot tell a
 * greyed-out "No Sauna" from "we never asked". Only a recorded yes is a claim
 * this page is entitled to make.
 */
const AMENITY_FIELDS = [
  'furnished', 'balcony', 'elevator', 'pool', 'garden',
  'sauna', 'jacuzzi', 'steamRoom', 'turkishBath', 'basement',
  'withinSite', 'eligibleForCredit', 'exchange',
]

/*
 * Re-validated here even though the backend already validates on write.
 *
 * Listings stored before Wave 10B1 never passed through that check, so the
 * only thing standing between a legacy `javascript:` value and an anchor href
 * is this function. Cheap, and it fails closed.
 */
const TOUR_HOSTS = ['matterport.com', 'kuula.co', 'youtube.com', 'youtu.be', 'vimeo.com']

const safeTourUrl = (raw) => {
  if (typeof raw !== 'string' || !raw.trim()) return ''

  let url
  try {
    url = new URL(raw.trim())
  } catch {
    return ''
  }

  if (url.protocol !== 'https:') return ''

  const host = url.hostname.toLowerCase()
  const allowed = TOUR_HOSTS.some((h) => host === h || host.endsWith('.' + h))

  return allowed ? url.toString() : ''
}

/*
 * A description trimmed to meta-description length.
 *
 * Search engines truncate around 160 characters; cutting at a word boundary and
 * appending an ellipsis is the difference between a clean summary and a sentence
 * that stops mid-word. Returns '' for anything unusable so the caller's `||`
 * falls through to the generated summary.
 */
const META_DESCRIPTION_MAX = 160

const metaDescription = (value) => {
  const trimmed = typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : ''
  if (trimmed === '') return ''
  if (trimmed.length <= META_DESCRIPTION_MAX) return trimmed

  const cut = trimmed.slice(0, META_DESCRIPTION_MAX)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`
}

const PropertyDetailsPage = () => {
  const { id } = useParams()
  const [record, setProperty] = useState(null)
  const [similar, setSimilar] = useState([])
  const [loading, setLoading] = useState(true)
  const [missingId, setMissingId] = useState(null)
  const [activeImg, setActiveImg] = useState(0)
  const { t, language } = useLanguage()
  const property = useMemo(() => propertyForDisplay(record, language), [record, language])
  // New namespace introduced by Wave 9c; this page had no translated strings
  // before, so only the location block below reads from it.
  const pd = t.propertyDetails || {}
  const [sending, setSending] = useState(false)
  const { isFavourite, toggleFavourite } = useFavourites()

  /*
   * description is localized — a { sourceLang, en, tr, ... } object, or a plain
   * string on a listing saved before that change. localizedText resolves either
   * shape in the visitor's language, falls back through English and then the
   * admin's own words, and drops provider-warning text so a poisoned
   * translation never renders. Resolved once here because the meta description
   * and the visible paragraph below must not disagree.
   */
  const description = localizedText(property?.description, language)

  // A listing whose deal is done. Only these may show an achieved price.
  const isClosed = property?.status === 'Sold' || property?.status === 'Rented'

  /*
   * Memoised so the object identity is stable across re-renders. useSeo's
   * effect lists jsonLd as a dependency, so a fresh object every render would
   * re-run the effect (and rewrite the script tag) on every keystroke in the
   * contact form below.
   */
  // A route change renders once with the previous property still in state.
  // Requiring the response id to match the route prevents property A from
  // being published under property B's canonical URL during that interval.
  const seoProperty = String(property?._id || '') === String(id) ? property : null
  const propertyJsonLd = useMemo(() => buildPropertyJsonLd(seoProperty, id), [seoProperty, id])

  useSeo({
    title: seoProperty
      ? t.seo.propertyTitle.replace('{district}', () => property.district).replace('{title}', () => property.title)
      : t.seo.propertyDetails,
    /*
     * The listing's own description when it has one, in the visitor's language,
     * falling back to a generated summary in that same language. The real copy
     * is the more useful of the two in a search result. Trimmed to a length a
     * search engine will show rather than truncate mid-word.
     */
    description: seoProperty
      ? metaDescription(description) ||
        t.seoDescriptions.propertySummary
          .replace('{listing}', () => listingTypeLabel(property.listingType, language))
          .replace('{title}', () => property.title)
          .replace('{district}', () => property.district)
          .replace('{beds}', () => property.beds)
          .replace('{baths}', () => property.baths)
          .replace('{sqm}', () => property.sqm)
      : t.seoDescriptions.propertyDetails,
    language,
    image: seoProperty?.mainImage || seoProperty?.images?.[0],
    path: `/properties/${id}`,
    type: 'article',
    // null while loading and for a property that failed to load, so a 404 or
    // an in-flight request never publishes structured data. See
    // lib/propertyJsonLd.js for what it does and does not claim.
    jsonLd: propertyJsonLd,
    noindex: missingId === id,
  })

  useEffect(() => {
    let active = true
    setLoading(true)
    setMissingId(null)
    setProperty(null)
    setSimilar([])
    api.get(`/properties/${id}`)
      .then(r => {
        if (!active) return
        setProperty(r.data.property)
        setActiveImg(0)
        if (r.data.property) {
          api.get('/properties', { params: { district: r.data.property.district, listingType: r.data.property.listingType } })
            .then(r2 => {
              if (active) setSimilar((r2.data.properties || []).filter(p => p._id !== id).slice(0, 3))
            })
            .catch(() => {})
        }
      })
      .catch(error => {
        if (!active) return
        setProperty(null)
        // A temporary outage must not remove an otherwise valid listing.
        if ([404, 410].includes(error.response?.status)) setMissingId(id)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id])

  const handleContact = async (e) => {
    e.preventDefault()
    if (sending || !property?._id) return
    const form = e.currentTarget
    const fields = new FormData(form)
    const values = {}
    for (const name of ['name', 'email', 'phone', 'message']) {
      values[name] = String(fields.get(name) || '').trim()
      if (!values[name]) {
        const field = form.elements.namedItem(name)
        field.value = ''
        field.reportValidity()
        return
      }
    }
    const listingUrl = `${SITE_URL}/properties/${encodeURIComponent(property._id)}`
    setSending(true)
    try {
      const { data: result } = await api.post('/contact', {
        name: values.name,
        email: values.email,
        phone: values.phone,
        interestType: property?.listingType === 'Rent' ? 'Renting' : 'Buying',
        message: `${property.title}\n${listingUrl}\n\n${values.message}`,
      }, contactOptions)
      if (result?.success !== true) throw new Error()
      toast.success(pd.messageSent)
      form.reset()
    } catch (error) {
      toast.error(deliveryUncertain(error) ? deliveryNotice(language) : pd.messageFailed)
    } finally {
      setSending(false)
    }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center pt-20">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#4b6741] border-t-transparent" />
    </div>
  )

  if (!property) return (
    <div className="min-h-screen flex items-center justify-center pt-20 px-6">
      <div className="text-center">
        <h1 style={{ fontFamily: 'Cinzel, serif' }} className="text-3xl font-semibold text-[#202a36]">{pd.notFound}</h1>
        <Link to="/properties" className="mt-6 inline-block rounded-full bg-[#202a36] px-6 py-3 text-white text-sm font-semibold">{pd.backToListings}</Link>
      </div>
    </div>
  )


  /*
   * Option VALUE labels are reused from the admin namespace rather than
   * duplicated: they are pure canonical-English -> translated maps with no
   * form-specific wording, and Wave 10B2 already translated all six. Field
   * LABELS are not reused — the admin ones are phrased for a form ("Net Area
   * (m²)", "Total Floors in Building") and would read wrongly here.
   */
  const optionLabels = t.adminPages?.properties || {}

  const specGroups = SPEC_GROUPS
    .map(([groupKey, fields]) => [
      groupKey,
      fields
        .filter((field) => isPresent(property[field]))
        .map((field) => {
          const stored = property[field]
          const map = ENUM_LABEL_MAPS[field] ? optionLabels[ENUM_LABEL_MAPS[field]] : null
          const shown = map?.[stored] ?? stored
          return [field, SQM_FIELDS.has(field) ? `${shown} m²` : String(shown)]
        }),
    ])
    .filter(([, rows]) => rows.length > 0)

  const amenities = AMENITY_FIELDS.filter((field) => property[field] === true)
  const transport = Array.isArray(property.nearbyTransport) ? property.nearbyTransport : []

  /*
   * Virtual tour. `hasVirtualTour` and `virtualTourUrl` are independent fields,
   * so the three states they can combine into are decided explicitly:
   *
   *   a usable URL, not explicitly denied -> the link. An unset
   *       `hasVirtualTour` does NOT suppress it: absence is not denial, which
   *       is the same rule the amenities above follow.
   *   hasVirtualTour === false            -> no link, even if a URL is stored.
   *       That false is an admin saying there is no tour, and the public page
   *       defers to it. The stored URL is untouched, merely not advertised.
   *   hasVirtualTour === true, no usable URL -> a badge, never a broken link.
   */
  const tourUrl = safeTourUrl(property.virtualTourUrl)
  const showTourLink = tourUrl !== '' && property.hasVirtualTour !== false
  const showTourBadge = property.hasVirtualTour === true && !showTourLink

  const images = property.images?.length ? property.images : (property.mainImage ? [property.mainImage] : ['https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80'])
  const fav = isFavourite(property._id)
  const whatsapp = property.whatsappNumber || property.agentPhone || ''

  // Shared by the assigned-agent block and the legacy one below it, so the
  // phone and email lines are written once rather than twice. A JSX value,
  // not a component — it must not remount when the page re-renders.
  const agentContactLines = (
    <>
      {property.agentPhone && (
        <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
          <svg className="h-4 w-4 text-[#4b6741]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
          {property.agentPhone}
        </div>
      )}
      {property.agentEmail && (
        <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
          <svg className="h-4 w-4 text-[#4b6741]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
          {property.agentEmail}
        </div>
      )}
    </>
  )


  return (
    <div className="min-h-screen pb-16" style={{ backgroundColor: C.softWhite }}>
      <div className="pt-24 pb-8" style={{ backgroundColor: C.charcoal }}>
        <div className="container mx-auto px-6">
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-400 mb-4">
            <Link to="/" className="hover:text-[var(--vk-text-on-dark)] transition">{t.nav.home}</Link>
            <span>/</span>
            <Link to="/properties" className="hover:text-[var(--vk-text-on-dark)] transition">{t.nav.properties}</Link>
            <span>/</span>
            <span className="text-[var(--vk-text-on-dark)] truncate max-w-xs">{property.title}</span>
          </div>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold mb-3 ${property.listingType === 'Rent' ? 'bg-[#4b6741] text-white' : 'bg-[#d97706] text-white'}`}>
                {property.listingType === 'Rent' ? t.propertyCard.forRent : t.propertyCard.forSale}
              </span>
              <h1 style={{ fontFamily: 'Cinzel, serif' }} className="text-3xl font-bold text-[var(--vk-text-on-dark)] md:text-4xl">{property.title}</h1>
              <div className="mt-3 flex items-center gap-2 text-slate-400">
                <svg className="h-4 w-4 text-[#4b6741]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                {[!isApproximateLocation(property) && property.address, property.district, t.propertyCard.istanbul].filter(Boolean).join(', ')}
              </div>
            </div>
            <button
              onClick={() => toggleFavourite(property._id)}
              className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition cursor-pointer ${fav ? 'bg-red-500 text-white' : 'bg-white/10 text-[var(--vk-text-on-dark)] hover:bg-white/20'}`}
            >
              <svg className="h-5 w-5" fill={fav ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
              {fav ? pd.saved : pd.save}
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-10">
        <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
          <div>
            {/* Gallery */}
            <div className="overflow-hidden rounded-2xl bg-black shadow-lg">
              {isVideoUrl(images[activeImg]) ? (
                <video src={images[activeImg]} aria-label={property.title} className="h-96 w-full object-contain" controls playsInline />
              ) : (
                <img src={images[activeImg]} alt={property.title} className="h-96 w-full object-cover" loading="lazy" />
              )}
            </div>
            {images.length > 1 && (
              <div className="vk-scroll-gold mt-3 flex gap-3 overflow-x-auto pb-2">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setActiveImg(i)} className={`shrink-0 overflow-hidden rounded-xl cursor-pointer ${activeImg === i ? 'ring-2 ring-[#4b6741]' : 'opacity-70 hover:opacity-100'}`}>
                    {isVideoUrl(img) ? (
                      <video src={img} aria-label={pd.videoLabel.replace('{number}', i + 1).replace('{title}', () => property.title)} className="h-20 w-28 bg-black object-cover" muted playsInline preload="metadata" />
                    ) : (
                      <img src={img} alt={`${property.title} — ${t.common.image} ${i + 1}`} className="h-20 w-28 object-cover" loading="lazy" />
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Stats */}
            <div className="mt-8 grid grid-cols-3 gap-4">
              {[
                { icon: '🛏', label: pd.bedrooms, val: property.beds },
                { icon: '🚿', label: pd.bathrooms, val: property.baths },
                { icon: '📐', label: pd.area, val: `${property.sqm} m²` },
              ].map(item => (
                <div key={item.label} className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm">
                  <p style={{ fontFamily: 'Cinzel, serif' }} className="text-2xl font-bold text-[#202a36]">{item.val}</p>
                  <p className="mt-1 text-sm text-slate-500">{item.label}</p>
                </div>
              ))}
            </div>

            {/* Description */}
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
              <h2 style={{ fontFamily: 'Cinzel, serif' }} className="text-2xl font-semibold text-[#202a36]">{pd.aboutTitle}</h2>
              <p className="mt-4 whitespace-pre-line leading-7 text-slate-600">{description || pd.defaultDescription}</p>

              <div className="mt-8 grid grid-cols-2 gap-4 text-sm">
                {[
                  [pd.propertyTypeLabel, propertyTypeLabel(property.propertyType, language)],
                  [pd.listingTypeLabel, listingTypeLabel(property.listingType, language)],
                  [pd.districtLabel, property.district],
                  [pd.statusLabel, propertyStatusLabel(property.status, language)],
                ].map(([l, v]) => (
                  <div key={l} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                    <span className="text-slate-500">{l}</span>
                    <span className="font-semibold text-[#202a36]">{v}</span>
                  </div>
                ))}
              </div>
            </div>


            <ListingDisclosure property={property} />

            {/* Detailed specifications — grouped, and each group hides when empty */}
            {specGroups.length > 0 && (
              <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                <h2 style={{ fontFamily: 'Cinzel, serif' }} className="text-2xl font-semibold text-[#202a36]">
                  {pd.specsTitle || 'Property Specs'}
                </h2>
                {specGroups.map(([groupKey, rows]) => (
                  <div key={groupKey} className="mt-6">
                    <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-400">
                      {pd[groupKey] || groupKey}
                    </h3>
                    <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                      {rows.map(([field, value]) => (
                        <div key={field} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3">
                          <span className="text-slate-500">{pd[field] || field}</span>
                          <span className="font-semibold text-[#202a36] text-end">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/*
              Features and nearby transport share a card, but the card is
              guarded on EITHER being present. The donor nests its transport
              chips inside an amenities-only guard, so a listing with transport
              but no recorded amenity shows neither.
            */}
            {(amenities.length > 0 || transport.length > 0) && (
              <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                <h2 style={{ fontFamily: 'Cinzel, serif' }} className="text-2xl font-semibold text-[#202a36]">
                  {pd.amenitiesTitle || 'Features & Amenities'}
                </h2>

                {amenities.length > 0 && (
                  <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {amenities.map((field) => (
                      <li key={field} className="flex items-center gap-2 rounded-xl bg-slate-50 px-4 py-3">
                        <svg
                          className="h-4 w-4 shrink-0 text-[#4b6741]"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span className="text-sm font-medium text-[#202a36]">
                          {optionLabels.amenityOptions?.[field] || field}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {transport.length > 0 && (
                  <>
                    <h3 className="mt-6 mb-2 text-xs font-semibold uppercase tracking-widest text-slate-400">
                      {pd.nearbyTransport || 'Nearby Transportation'}
                    </h3>
                    <ul className="flex flex-wrap gap-2">
                      {transport.map((option) => (
                        <li
                          key={option}
                          className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-[#4b6741]"
                        >
                          {optionLabels.transportOptions?.[option] || option}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            )}

            {/* Virtual tour — a link out, never an embed. No iframe, no HTML injection. */}
            {(showTourLink || showTourBadge) && (
              <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                <h2 style={{ fontFamily: 'Cinzel, serif' }} className="text-2xl font-semibold text-[#202a36]">
                  {pd.virtualTourTitle || 'Virtual Tour'}
                </h2>
                {showTourLink ? (
                  <a
                    href={tourUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#4b6741] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#3d5535]"
                  >
                    <svg
                      className="h-4 w-4 shrink-0"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    {pd.viewVirtualTour || 'View Virtual Tour'}
                  </a>
                ) : (
                  <p className="mt-5 text-slate-600">
                    {pd.virtualTourAvailable || 'A virtual tour is available for this property. Contact the agent to arrange it.'}
                  </p>
                )}
              </div>
            )}

            {/*
              Location. The order of these two branches is the privacy rule:
              APPROXIMATE is tested first and wins outright, so a listing whose
              owner asked to hide the exact spot can never fall through to the
              map branch — not even if a future API regression attached
              coordinates to it. Only then is an exact, valid pin considered.
              A listing with no usable location renders nothing at all rather
              than an empty 'no location' card.
            */}
            {isApproximateLocation(property) ? (
              <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                <h2 style={{ fontFamily: 'Cinzel, serif' }} className="text-2xl font-semibold text-[#202a36]">
                  {pd.approximateLocation || 'Approximate Location'}
                </h2>
                <p className="mt-4 leading-7 text-slate-600">
                  {pd.approximateLocationNotice || 'The exact location of this property is kept private. Contact the agent for more information.'}
                </p>
                {Number.isFinite(property.location?.approxRadiusKm) &&
                  property.location.approxRadiusKm >= 1 &&
                  property.location.approxRadiusKm <= 20 && (
                  <p className="mt-3 text-sm text-slate-500">
                    {pd.approximateRadius || 'Approximate radius'}: {property.location.approxRadiusKm} {pd.kilometres || 'km'}
                  </p>
                )}
              </div>
            ) : isPubliclyMappable(property) ? (
              <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                <h2 style={{ fontFamily: 'Cinzel, serif' }} className="text-2xl font-semibold text-[#202a36] mb-5">
                  {pd.location || 'Location'}
                </h2>
                <SinglePropertyMap property={property} labels={pd} />
              </div>
            ) : null}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Price & Contact */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sticky top-24">
              <p className="text-sm uppercase tracking-wide text-slate-500">{isClosed ? pd.askingPrice : pd.price}</p>
              <p style={{ fontFamily: 'Cinzel, serif' }} className="mt-1 text-3xl font-bold text-[#d97706]">
                {formatPrice(property.price, property.listingType, property.priceLabel, language)}
              </p>

              {/*
                The achieved price, shown only on a closed listing that actually
                recorded one. `price` above stays the asking price, so the two
                together read as the case study they are ("listed at X, achieved
                Y"). A Sold listing with no soldPrice renders nothing here —
                nobody recorded the figure, which is not the same as zero.
              */}
              {isClosed && typeof property.soldPrice === 'number' ? (
                <p className="mt-2 text-sm text-slate-600">
                  <span className="uppercase tracking-wide text-slate-500">
                    {property.status === 'Rented' ? (pd.letPrice || 'Let for') : (pd.soldPrice || 'Sold for')}
                  </span>{' '}
                  <span className="font-semibold text-[#202a36]">
                    {formatPrice(property.soldPrice, property.listingType, property.priceLabel, language)}
                  </span>
                  {property.soldDate ? (
                    <span className="text-slate-500">
                      {' — '}
                      {new Date(property.soldDate).toLocaleDateString(language, { year: 'numeric', month: 'long' })}
                    </span>
                  ) : null}
                </p>
              ) : null}

              <hr className="my-5 border-slate-100" />

              {/*
                Agent identity. The assigned account wins outright: when
                `agent` is set the name comes from that User, and the legacy
                free-text agentName is not rendered at all — otherwise an old
                listing reassigned to a new agent would print both names.
                Listings created before the agent system fall back to it.

                "Agent" is a fixed label, not a stored per-person job title.
              */}
              {property.agent ? (
                <div className="mb-5">
                  <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                    {property.agent.avatar ? (
                      <img src={property.agent.avatar} alt={property.agent.name} className="h-10 w-10 shrink-0 rounded-full object-cover" loading="lazy" />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#202a36] text-sm font-bold text-white">
                        {property.agent.name?.[0]?.toUpperCase() || 'A'}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">{pd.listedBy}</p>
                      <p className="truncate font-semibold text-[#202a36]">{property.agent.name}</p>
                      <p className="truncate text-xs text-slate-500">{t.settingsPage.roleAgent}</p>
                    </div>
                  </div>
                  {agentContactLines}
                </div>
              ) : property.agentName ? (
                <div className="mb-5">
                  <p className="mb-3 text-sm font-semibold text-slate-700">{t.settingsPage.roleAgent}</p>
                  <p className="font-semibold text-[#202a36]">{property.agentName}</p>
                  {agentContactLines}
                </div>
              ) : null}

              <div className="space-y-3">
                {whatsapp && (
                  <a href={`https://wa.me/${whatsapp.replace(/\D/g,'')}?text=${encodeURIComponent(pd.whatsappMessage.replace('{title}', () => property.title))}`}
                    target="_blank" rel="noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-green-600 py-3 text-sm font-semibold text-white transition hover:bg-green-700 cursor-pointer"
                  >
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.124.553 4.12 1.523 5.851L.057 23.535a.75.75 0 00.937.93l5.815-1.484A11.946 11.946 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.698 9.698 0 01-4.964-1.364l-.356-.213-3.694.943.975-3.605-.232-.371A9.705 9.705 0 012.25 12C2.25 6.615 6.615 2.25 12 2.25S21.75 6.615 21.75 12 17.385 21.75 12 21.75z"/></svg>
                    WhatsApp
                  </a>
                )}
                {property.agentEmail && (
                  <a href={`mailto:${property.agentEmail}?subject=${encodeURIComponent(pd.emailSubject.replace('{title}', () => property.title))}`}
                    className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#202a36] py-3 text-sm font-semibold text-[#202a36] transition hover:bg-[#202a36] hover:text-white cursor-pointer"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                    {pd.emailAgent}
                  </a>
                )}
                {property.agentPhone && (
                  <a href={`tel:${property.agentPhone}`}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 cursor-pointer"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                    {pd.callAgent}
                  </a>
                )}
              </div>

              {/* Quick Contact Form */}
              <hr className="my-5 border-slate-100" />
              <h3 className="mb-4 text-sm font-semibold text-slate-700">{t.contactPage.formHeading}</h3>
              <form key={property._id} onSubmit={handleContact} className="space-y-3" aria-busy={sending} aria-label={t.contactPage.formHeading}>
                <input type="text" name="name" autoComplete="name" aria-label={t.contactPage.nameLabel}
                  placeholder={t.contactPage.namePlaceholder} disabled={sending}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4b6741]" required />
                <input type="email" name="email" dir="ltr" autoComplete="email" aria-label={t.contactPage.emailLabel}
                  placeholder={t.contactPage.emailLabel} disabled={sending}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4b6741]" required />
                <input type="tel" name="phone" dir="ltr" autoComplete="tel" pattern=".*\p{Nd}.*" aria-label={t.contactPage.phoneLabel}
                  placeholder={t.contactPage.phoneLabel} disabled={sending}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4b6741]" required />
                <textarea rows={3} name="message" aria-label={t.contactPage.messageLabel}
                  placeholder={pd.whatsappMessage.replace('{title}', () => property.title)} disabled={sending}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4b6741]" required />
                <DataNotice purpose="property" />
                <button type="submit" disabled={sending}
                  className="w-full rounded-full bg-[#4b6741] py-3 text-sm font-semibold text-white transition hover:bg-[#3d5535] disabled:opacity-60 cursor-pointer"
                >
                  {sending ? t.contactPage.sending : t.contactPage.sendBtn}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Similar Properties */}
        {similar.length > 0 && (
          <div className="mt-16">
            <h2 style={{ fontFamily: 'Cinzel, serif' }} className="text-2xl font-semibold text-[#202a36] mb-8">{pd.similarTitle}</h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {similar.map(p => <PropertyCard key={p._id} property={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default PropertyDetailsPage
