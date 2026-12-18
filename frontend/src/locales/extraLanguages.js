import es from './extraES.js'
import zh from './extraZH.js'
import ja from './extraJA.js'

// Visitor and dashboard copy are independent of the language keys accepted
// by the shared API. New keys always have an English fallback.
function overlay(base, copy) {
  if (copy === undefined) return base
  if (Array.isArray(copy) || !copy || typeof copy !== 'object') return copy
  const result = { ...base }
  for (const [key, value] of Object.entries(copy)) result[key] = overlay(base?.[key], value)
  return result
}

export function extraLanguages(english) {
  return { es: overlay(english, es), zh: overlay(english, zh), ja: overlay(english, ja) }
}
