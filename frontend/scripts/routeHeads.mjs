// Share the same client bundle and CMS across public pages. Provide a useful
// first response to link previews that read HTML without running React.
import { renewalCopy } from '../src/lib/renewalCopy.js'
import translations from '../src/locales/publicCatalog.js'
import { businessIdentity } from '../src/lib/businessIdentity.js'
import { firstView, escape } from './firstView.mjs'
import { SITE_URL, serviceMeta, websiteMeta } from '../src/lib/serviceMeta.js'

const renewalSlug = 'kentsel-donusum-kat-karsiligi'
const services = [renewalSlug, 'architecture', 'interior-design', 'construction', 'renovation']
const routes = [...services, 'properties', 'about', 'team', 'contact', 'privacy']
export function routeHead(html, slug) {
  const key = slug === 'interior-design' ? 'interior' : slug
  const tr = translations.tr
  const renewal = slug === renewalSlug ? renewalCopy('tr') : null
  const title = escape((renewal?.title || tr.seo[key]) + ' | Varlı Kent')
  const description = escape(renewal?.description || tr.seoDescriptions[key])
  const url = SITE_URL + '/' + slug
  const values = {
    description, 'og:url': url, 'og:title': title, 'og:description': description,
    'twitter:title': title, 'twitter:description': description,
  }
  let cover
  if (services.includes(slug)) {
    const page = renewal || tr[key + 'Page']
    const { image, jsonLd } = serviceMeta(slug, page.h1, page.subtitle || page.intro)
    cover = new URL(image).pathname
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
  return firstView(html, key, cover)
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
      const template = String(index.source).replace(
        /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/,
        (_, open, json, close) => {
          const office = { ...JSON.parse(json), legalName: businessIdentity.title }
          return open + JSON.stringify(office).replaceAll('<', '\\u003c') + close
        },
      )
      const website = JSON.stringify(websiteMeta).replaceAll('<', '\\u003c')
      index.source = firstView(template, 'home', '/images/homeHero.webp').replace('</head>', () =>
        '<script type="application/ld+json" id="vk-page-jsonld">' + website + '</script>\n  </head>')
      const emit = (fileName, source) => this.emitFile({ type: 'asset', fileName, source })
      for (const slug of routes) emit('pages/' + slug + '.html', routeHead(template, slug))

      // Direct listing requests must not declare the homepage as canonical.
      // The client supplies the listing metadata after the API returns.
      const shell = template
        .replace(/<link rel="canonical"[^>]*>/g, '')
        .replace(/<meta (?:name|property)="(?:og:[^"]+|twitter:[^"]+|description)"[^>]*>/g, '')
        .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
        .replace(/<title>[^<]*<\/title>/, '<title>Varlı Kent</title>')
      emit('pages/listing.html', shell)
      const privateShell = shell.replace('content="index, follow"', 'content="noindex, nofollow"')
      emit('pages/account.html', privateShell)
      emit('404.html', firstView(privateShell.replace('<title>Varlı Kent', '<title>Sayfa bulunamadı | Varlı Kent'), 'missing'))
    },
  },
}
