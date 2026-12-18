import test from 'node:test'
import assert from 'node:assert/strict'
import { bindWorkTrack, workLabels, workProjects } from '../src/lib/workGallery.js'

test('showroom uses source titles and panel order, never translated title collisions', () => {
  const list = workProjects([
    { url: 'hidden.jpg', visible: false, title: 'Sahil' },
    { _id: 'cover', url: '1.jpg', title: { tr: 'Sahil', en: 'Sea', sourceLang: 'tr' }, caption: { tr: 'Ön', en: 'Entry' } },
    { url: '2.jpg', title: { tr: 'Kıyı', en: 'Sea', sourceLang: 'tr' } },
    { _id: 'clip', url: '3.mp4?x=1', title: ' Sahil ', detailText: 'Video' },
    { url: '3.mp4?x=1', title: 'Sahil' },
    { url: '4.jpg', title: 'Sahil', serviceType: 'renovation' },
    { url: '5.jpg', caption: 'No title' }, { url: '6.jpg', caption: 'No title' },
    { url: '' }, null,
  ], 'en')
  assert.equal(list.length, 5)
  assert.equal(list[0].title, 'Sea')
  assert.equal(list[0].caption, 'Entry')
  assert.equal(list[0].cover.url, '1.jpg')
  assert.deepEqual(list[0].slides.map(item => item._id), ['cover', 'clip'])
  assert.ok(list[0].slides[1].video)
  assert.equal(list[0].slides[1].detailText, 'Video')
  assert.equal(list[3].title, 'No title')
  assert.deepEqual(workProjects(null), [])
})

test('localized navigation covers all requested languages', () => {
  assert.equal(new Set(['en', 'tr', 'ar', 'es', 'de', 'ru', 'ja', 'zh'].map(language => workLabels(language).next)).size, 8)
  assert.ok(workLabels('ar').rtl)
  assert.equal(typeof bindWorkTrack, 'function')
})
