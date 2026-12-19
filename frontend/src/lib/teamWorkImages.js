// Restrict transformations to plain, versioned public uploads. Signed URLs,
// manually transformed URLs and assets on other hosts must remain untouched.
const publicImage = /^https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/v\d+\/(?:[\w-]+\/)*[\w-]+\.(?:png|jpe?g|webp|avif)$/i

export function teamThumbnailSources({ url, cropUrl }) {
  const primary = cropUrl || url
  const sources = []
  if (publicImage.test(primary)) {
    const resize = width => primary.replace('/upload/', `/upload/c_limit,w_${width},f_auto,q_auto/`)
    sources.push({
      src: resize(320),
      srcSet: `${resize(320)} 320w, ${resize(640)} 640w`,
      sizes: 'auto, (min-width: 1024px) 174px, (min-width: 640px) 30vw, 45vw',
    })
  }
  // A CDN may have strict transformations enabled or a crop may have expired.
  sources.push({ src: primary })
  if (primary !== url) sources.push({ src: url })
  return sources
}
