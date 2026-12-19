// A fast, usable Turkish first response with ordinary links. React replaces
// it on boot and remains authoritative for CMS copy, language and forms.
// Keep volatile fields (listings, ratings, figures and staff) out of the build.
import t from '../src/locales/publicCatalog.js'
import { enquiryCopy } from '../src/lib/enquiry.js'
import { homeContacts } from '../src/lib/homeShowcase.js'
import { propertyFilterCopy } from '../src/lib/propertyFilters.js'
import { renewalCopy } from '../src/lib/renewalCopy.js'

const { tr } = t
const office = homeContacts()
const renewal = renewalCopy('tr')
const service = tr.services.items
const root = '<div id="root"></div>'
const paths = [
  ['/', tr.nav.home],
  ['/architecture', service.architecture.label],
  ['/interior-design', service.interior.label],
  ['/renovation', service.renovation.label],
  ['/construction', service.construction.label],
  ['/properties', service.realestate.label],
  ['/kentsel-donusum-kat-karsiligi', renewal.h1],
  ['/about', tr.aboutPage.heroHeading],
  ['/team', tr.teamPage.heading],
  ['/contact', tr.nav.contact],
  ['/privacy', tr.privacyPolicy.title],
]

export const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;')

export function firstView(html, key, cover) {
  const pages = {
    home: [enquiryCopy.tr.heading.join(' '), tr.seoDescriptions.home],
    properties: [propertyFilterCopy('tr').heading, tr.seoDescriptions.properties],
    team: [tr.teamPage.heading, tr.teamPage.subtitle],
    about: [tr.aboutPage.heroHeading, tr.aboutPage.heroSubtext],
    contact: [tr.contactPage.heading, tr.contactPage.subtitle],
    privacy: [tr.privacyPolicy.title, tr.seoDescriptions.privacy],
    'kentsel-donusum-kat-karsiligi': [renewal.h1, renewal.intro],
    missing: ['Sayfa bulunamadı', 'Bağlantıyı kontrol edin veya aşağıdaki sayfalardan birini seçin.'],
  }
  const [title, text] = pages[key] || [tr[key + 'Page'].h1, tr[key + 'Page'].subtitle]
  // Contact details come from Site Settings, which the build cannot read; the
  // first view lists none until React shows the saved ones (see homeContacts).
  const contact = [office.tel && `<a href="${office.tel}">${office.phone}</a>`,
    office.email && `<a href="mailto:${office.email}">${office.email}</a>`].filter(Boolean).join(' · ')
  const links = paths.map(([path, label]) => '<a href="' + path + '">' + escape(label) + '</a>').join('\n')
  const markup = `<div id="root">
    <main id="vk-initial-html" lang="tr">
      <div>
        <a class="vk-initial-brand" href="/">VARLI KENT</a>
        <h1>${escape(title)}</h1>
        <p>${escape(text)}</p>
        ${contact ? '<address>' + contact + '</address>' : ''}
        <nav aria-label="Site bağlantıları">${links}</nav>
      </div>
    </main>
  </div>`
  if (!html.includes(root)) throw new Error('Missing React mount point')
  const head = `${cover ? '<link rel="preload" as="image" type="image/webp" fetchpriority="high" href="' + cover + '" />' : ''}
    <style>
      #vk-initial-html{box-sizing:border-box;min-height:100vh;padding:clamp(2rem,7vw,6rem) 6%;display:grid;align-items:center;background:#1e211e${cover ? ' linear-gradient(#121c16aa,#141814ed),url(' + cover + ') center/cover' : ''};color:#faf8f2;overflow-wrap:anywhere}
      #vk-initial-html>div{max-width:66rem;margin:auto;width:100%}
      #vk-initial-html a{color:inherit;text-decoration:underline;text-underline-offset:.24em}
      #vk-initial-html a.vk-initial-brand{letter-spacing:.26em;text-decoration:none;color:#e8cb90;font:600 1.1rem Georgia,serif}
      #vk-initial-html h1{max-width:22ch;margin:1.2rem 0;font:500 clamp(2.1rem,5vw,4rem)/1.14 Georgia,serif}
      #vk-initial-html p,#vk-initial-html address{margin:1rem 0;max-width:56ch;font:400 1.06rem/1.6 system-ui,sans-serif}
      #vk-initial-html nav{display:flex;flex-wrap:wrap;gap:.15rem 1.4rem;border-top:1px solid #ffffff55;margin-top:2rem;padding-top:1rem;font:400 1rem/1.4 system-ui,sans-serif}
      #vk-initial-html nav a{display:inline-flex;align-items:center;min-height:44px}
    </style>`
  return html.replace('</head>', () => head + '\n  </head>').replace(root, () => markup)
}
