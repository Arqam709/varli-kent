import { isUsable } from './localizedText.js'
import { pageFieldPreview } from './pageContentCatalogue.js'
import { shippedWording } from './pageContentShipped.js'

/*
 * WHAT THE EDITOR SHOWS about a field's translations.
 *
 * The backend reports the state of what is STORED for each language
 * (utils/translationState.js): source, missing, unknown, translated, manual,
 * stale. That is not yet what an admin needs to know, because a language with
 * nothing stored is usually perfectly healthy: the page falls back to the
 * website's built-in translation of that same text.
 *
 * So the stored state is combined here with two things only the frontend
 * knows — the registry default a field started from, and the catalogue text a
 * page falls back to — into what is displayed:
 *
 *   source      the language the text was written in
 *   current     a stored machine translation of the current source text
 *   manual      a stored hand-written translation of the current source text
 *   existing    a stored translation from before tracking began; its source
 *               version is unknown. Not a problem in itself.
 *   builtin     nothing stored, and none needed: the source is still the
 *               original wording, so the built-in translation matches it
 *   stale       a stored translation of an EARLIER source text
 *   outdated    nothing stored, and the source has been edited: visitors see
 *               the built-in translation of the ORIGINAL wording
 *   missing     nothing stored and no built-in translation: visitors see the
 *               source text
 *
 * The backend's vocabulary is not changed, renamed or reinterpreted here: each
 * backend state maps to exactly one group of the above.
 */

export const TRANSLATION_STATUS_LANGUAGES = ['en', 'tr', 'ar', 'de', 'ru', 'ur']

/** Every status the editor can display, calmest first. */
export const DISPLAY_STATUSES = ['source', 'current', 'manual', 'builtin', 'existing', 'stale', 'outdated', 'missing']

/** The statuses that ask for the admin's attention by themselves. */
export const ATTENTION_STATUSES = ['stale', 'outdated', 'missing']

/** Where the text a visitor sees comes from. */
export const TEXT_ORIGINS = ['stored', 'builtin', 'source']

/**
 * What the editor may offer for one language of one field.
 *
 *   allowed     a Retry action: the backend will translate it again
 *   protected   no action, and a line saying why: the text is kept as it is
 *
 * Anything else has no retry at all (null).
 */
export const RETRY_OPTIONS = ['allowed', 'protected']

/*
 * Mirrors the backend's rule (utils/translationState.js retryBlockedBy), which
 * is the one that is enforced: only a tracked MACHINE translation of an earlier
 * source, or a language with nothing stored, is ever translated again. Text
 * from before tracking and hand-written text are never replaced — whatever
 * failure is recorded beside them.
 */
const retryOf = ({ status, field, lang, failure }) => {
  const byHand = field?.meta?.langs?.[lang]?.by === 'manual'

  if (status === 'stale') return byHand ? 'protected' : 'allowed'
  if (status === 'outdated') return 'allowed'
  // Nothing stored and no built-in text: retryable once there is a saved
  // source to translate from.
  if (status === 'missing') return field && isUsable(field[field.sourceLang]) ? 'allowed' : null
  // Kept as it is. Only said when something has drawn attention to it.
  if ((status === 'existing' || status === 'manual') && failure) return 'protected'
  return null
}

// Failure identifiers (backend TRANSLATION_FAILURE_REASONS) → the handful of
// things worth telling an admin apart. Anything unrecognised is 'failed'.
const FAILURE_KINDS = {
  quota: 'quota',
  too_long: 'tooLong',
  echo: 'echo',
}
export const failureKind = (error) => (typeof error === 'string' && error ? FAILURE_KINDS[error] || 'failed' : null)

const sameWording = (a, b) =>
  typeof a === 'string' && typeof b === 'string' && a.replace(/\s+/g, ' ').trim() === b.replace(/\s+/g, ' ').trim()

// A legacy registry seed may no longer match the public English wording.
// Compare what the page actually displays, including replacement of old
// hero captions. Two-argument callers can still check a raw registry seed.
export const sourceIsDefault = (def, field, pageKey, context) => {
  if (!field || !isUsable(field[field.sourceLang])) return true
  if (field.sourceLang !== 'en') return false
  if (!pageKey) return sameWording(field.en, def.default)
  // The same shipped wordings resolveCmsField uses for es/zh/ja (F1), plus
  // the built-in text an unsaved field shows.
  const { builtIn } = pageFieldPreview(pageKey, def.key, 'en', undefined, context)
  return [builtIn, ...shippedWording(pageKey, def.key)].some(wording => sameWording(field.en, wording))
}

const BACKEND_TO_DISPLAY = { source: 'source', translated: 'current', manual: 'manual', unknown: 'existing', stale: 'stale' }

/**
 * One row per language for one text field.
 *
 *   pageKey   the page the field belongs to
 *   def       the field's registry definition ({ key, default, … })
 *   field     what is stored for it — undefined when it was never saved
 *   states    the backend's translationStates[fieldKey] — undefined for a
 *             field that is not stored
 *
 * Each row: { lang, status, text, origin, failure, attention, retry }
 *
 *   text        what a visitor of that language sees right now, from the same
 *               resolver the public pages use
 *   origin      'stored' | 'builtin' | 'source' — where that text comes from
 *   failure     null, or why the last automatic attempt failed
 *               ('failed' | 'quota' | 'tooLong' | 'echo')
 *   attention   true when the status is one of ATTENTION_STATUSES, or the last
 *               automatic attempt failed
 *   retry       'allowed' | 'protected' | null — see RETRY_OPTIONS
 */
export const describeFieldTranslations = ({ pageKey, def, field, states, context }) => {
  const sourceLang = field?.sourceLang || 'en'
  const isDefault = sourceIsDefault(def, field, pageKey, context)

  return TRANSLATION_STATUS_LANGUAGES.map((lang) => {
    const { text, builtIn, conditional, replaced } = pageFieldPreview(pageKey, def.key, lang, field, context)
    // No translation is needed for an empty optional block. Once an
    // editor supplies a source, an absent fallback really is missing.
    const hasBuiltIn = isUsable(builtIn) || (conditional && isDefault)
    const stored = isUsable(field?.[lang]) && !replaced
    // A field that is not stored has no backend states: its source is the
    // English default and nothing else exists.
    const backend = states?.[lang] || (lang === sourceLang ? 'source' : 'missing')

    let status = BACKEND_TO_DISPLAY[backend]
    if (!status) {
      if (hasBuiltIn) status = isDefault ? 'builtin' : 'outdated'
      else status = 'missing'
    }

    // Status reflects stored provenance. Origin describes the rendered
    // text, which can replace a legacy caption even on an existing field.
    const origin = stored ? (lang === sourceLang ? 'source' : 'stored') : hasBuiltIn ? 'builtin' : 'source'

    const failure = failureKind(field?.meta?.langs?.[lang]?.error)

    return {
      lang, status, text, origin, failure,
      attention: ATTENTION_STATUSES.includes(status) || Boolean(failure),
      retry: retryOf({ status, field, lang, failure }),
    }
  })
}

/**
 * A page's translations at a glance.
 *
 *   counts      { <status>: number } over every text field × the five
 *               non-source languages (the source itself is not a translation)
 *   failures    languages whose last automatic attempt failed
 *   attention   languages that need a look: an attention status or a failure
 */
export const summarizePageTranslations = (rowsByField) => {
  const counts = Object.fromEntries(DISPLAY_STATUSES.filter((status) => status !== 'source').map((status) => [status, 0]))
  let failures = 0
  let attention = 0

  for (const rows of Object.values(rowsByField)) {
    for (const row of rows) {
      if (row.status === 'source') continue
      counts[row.status] += 1
      if (row.failure) failures += 1
      if (row.attention) attention += 1
    }
  }

  return { counts, failures, attention }
}
