import test from 'node:test'
import assert from 'node:assert/strict'
import { teamThumbnailSources } from '../src/lib/teamWorkImages.js'

const base = 'https://res.cloudinary.com/test/image/upload/'
const url = base + 'v17200/gallery/view.png'
const cropUrl = base + 'v17201/gallery/crop.jpg'

test('square grid previews use the edited crop, with raw crop then original as finite fallbacks', () => {
  const item = Object.freeze({ url, cropUrl })
  const [preview, ...fallbacks] = teamThumbnailSources(item)
  assert.equal(preview.src, base + 'c_lfill,g_center,w_320,h_320,f_auto,q_auto/v17201/gallery/crop.jpg')
  assert.equal(preview.srcSet, preview.src + ' 320w, ' + base + 'c_lfill,g_center,w_640,h_640,f_auto,q_auto/v17201/gallery/crop.jpg 640w')
  assert.ok(preview.sizes)
  assert.deepEqual(fallbacks, [{ src: cropUrl }, { src: url }])
})

test('an uncropped work gets a preview and only one raw fallback', () => {
  for (const crop of [null, '', url]) {
    const [preview, ...fallbacks] = teamThumbnailSources({ url, cropUrl: crop })
    assert.equal(preview.src, base + 'c_lfill,g_center,w_320,h_320,f_auto,q_auto/v17200/gallery/view.png')
    assert.equal(preview.srcSet, preview.src + ' 320w, ' + base + 'c_lfill,g_center,w_640,h_640,f_auto,q_auto/v17200/gallery/view.png 640w')
    assert.deepEqual(fallbacks, [{ src: url }])
  }
})

test('local, signed, transformed, tokenized and non-image URLs pass through unchanged', () => {
  for (const src of [
    '/work.jpg', url.replace('.com/', '.com.example/'), url + '?signature=x',
    base + 's--abcd--/v3/work.jpg', base + 'w_500/v3/work.jpg', base + 'v3/work.pdf',
  ]) assert.deepEqual(teamThumbnailSources({ url: src }), [{ src }])
  assert.deepEqual(teamThumbnailSources({ url, cropUrl: '/crop.jpg' }), [{ src: '/crop.jpg' }, { src: url }])
})
