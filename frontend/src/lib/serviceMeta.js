export const SITE_URL = 'https://www.varlikent.com'

// Keep the markup aligned with the translated, CMS-editable hero.
export function serviceMeta(slug, name, description) {
  const photo = slug === 'interior-design' ? 'interior' : slug
  const image = SITE_URL + '/images/' + photo + 'Hero.webp'
  return {
    image,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name,
      description,
      url: SITE_URL + '/' + slug,
      image,
      provider: { '@type': 'Organization', name: 'Varlı Kent', url: SITE_URL + '/' },
      areaServed: ['Beylikdüzü', 'Büyükçekmece'],
    },
  }
}
