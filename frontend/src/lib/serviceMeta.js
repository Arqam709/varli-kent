export const SITE_URL = 'https://www.varlikent.com'

// Both the HTML response and client navigation use this single site identity.
export const websiteMeta = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': SITE_URL + '/#website',
  name: 'Varlı Kent',
  alternateName: 'VarlıKent',
  url: SITE_URL + '/',
  publisher: { '@id': SITE_URL + '/#office' },
}

// Keep the markup aligned with the translated, CMS-editable hero.
export function serviceMeta(slug, name, description) {
  const photo = slug === 'interior-design' ? 'interior' : slug
  const image = slug === 'kentsel-donusum-kat-karsiligi'
    ? SITE_URL + '/images/renewal.webp'
    : SITE_URL + '/images/' + photo + 'Hero.webp'
  return {
    image,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': SITE_URL + '/' + slug + '#service',
      name,
      description,
      url: SITE_URL + '/' + slug,
      image,
      provider: { '@id': SITE_URL + '/#office', name: 'Varlı Kent', url: SITE_URL + '/' },
      areaServed: ['Gürpınar, Beylikdüzü', 'Beylikdüzü', 'Büyükçekmece', 'İstanbul'],
    },
  }
}
