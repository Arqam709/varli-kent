// Share the same client bundle and CMS across public pages. Provide a useful
// first response to link previews that read HTML without running React.
import { renewalCopy } from '../src/lib/renewalCopy.js'
import translations from '../src/locales/translations.js'
import { SITE_URL, serviceMeta } from '../src/lib/serviceMeta.js'

const renewalSlug = 'kentsel-donusum-kat-karsiligi'
const services = [renewalSlug, 'architecture', 'interior-design', 'construction', 'renovation']
const routes = [...services, 'properties', 'about', 'team', 'contact', 'privacy']
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;')

export function routeHead(html, slug) {
  const key = slug === 'interior-design' ? 'interior' : slug
  const tr = translations.tr
  const renewal = slug === renewalSlug ? renewalCopy('tr') : null
  const title = escape((renewal?.title || tr.seo[key]) + ' | VarliKent')
  const description = escape(renewal?.description || tr.seoDescriptions[key])
  const url = SITE_URL + '/' + slug
  const values = {
    description, 'og:url': url, 'og:title': title, 'og:description': description,
    'twitter:title': title, 'twitter:description': description,
  }
  if (services.includes(slug)) {
    const page = renewal || tr[key + 'Page']
    const { image, jsonLd } = serviceMeta(slug, page.h1, page.subtitle || page.intro)
    const cover = new URL(image).pathname
    html = html.replace('</head>', () =>
      '<link rel="preload" as="image" type="image/webp" fetchpriority="high" href="' + cover + '" />\n  </head>')
    values['og:image'] = values['twitter:image'] = image
    values['og:image:type'] = 'image/webp'
    // The home JPEG's width and height do not apply to a service cover.
    html = html.replace(/<meta property="og:image:(?:width|height)"[^>]*>/g, '')
    // useSeo updates this same node when the CMS or the active language
    // supplies a new hero, and removes it when leaving the service page.
    const data = JSON.stringify(jsonLd).replaceAll('<', '\\u003c')
    html = html.replace('</head>', () =>
      '<script type="application/ld+json" id="vk-page-jsonld">' + data + '</script>\n  </head>')
  }
  return html
    .replace(/<title>[^<]*<\/title>/, () => '<title>' + title + '</title>')
    .replace(/<link rel="canonical" href="[^"]*"/, () => '<link rel="canonical" href="' + url + '"')
    .replace(/(<meta (?:name|property)="([^"]+)" content=")[^"]*"/g,
      (tag, prefix, name) => Object.hasOwn(values, name) ? prefix + values[name] + '"' : tag)
}

// Run after Vite has assigned the final CSS and JS asset URLs.
export const publicPageHeads = {
  name: 'varli-kent-public-heads',
  apply: 'build',
  enforce: 'post',
  generateBundle: {
    order: 'post',
    handler(_, bundle) {
      const index = bundle['index.html']
      if (!index) this.error('Public page metadata requires the built index.html')
      for (const slug of routes) {
        this.emitFile({
          type: 'asset', fileName: 'pages/' + slug + '.html',
          source: routeHead(String(index.source), slug),
        })
      }
    },
  },
}
