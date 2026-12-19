// Serialize the fully resolved dictionaries once at build time. Keep the
// normal synchronous catalogue for CMS tooling, local development and tests.
import { fileURLToPath } from 'node:url'
import { isDeepStrictEqual } from 'node:util'
import catalog, { visitorLanguages } from '../src/locales/publicCatalog.js'

const source = fileURLToPath(new URL('../src/locales/publicCatalog.js', import.meta.url)).replaceAll('\\', '/')
const prefix = 'virtual:vk-copy/'

function dictionary(copy) {
  const json = JSON.stringify(copy)
  if (!isDeepStrictEqual(copy, JSON.parse(json))) throw new Error('Language data must be JSON serializable')
  return json
}

export const languageChunks = {
  name: 'varli-kent-language-chunks',
  apply: 'build',
  enforce: 'pre',
  resolveId(id) {
    if (id.startsWith(prefix)) return '\0' + id
  },
  load(id) {
    if (id.startsWith('\0' + prefix)) {
      const key = id.slice(prefix.length + 1, -3)
      return 'export default ' + dictionary(catalog[key])
    }
    if (id.replaceAll('\\', '/') !== source) return
    // English is also a fallback for individual keys in every locale.
    const { en, tr, ...deferred } = catalog
    const chunks = Object.keys(deferred).map(code =>
      JSON.stringify(code) + ': () => import(' + JSON.stringify(prefix + code + '.js') + ')')
    return [
      'export const visitorLanguages = ' + JSON.stringify(visitorLanguages),
      'export const visitorCodes = visitorLanguages.map(([code]) => code)',
      'export const localeLoaders = {' + chunks.join(',') + '}',
      'export default ' + dictionary({ tr, en }),
    ].join('\n')
  },
}
