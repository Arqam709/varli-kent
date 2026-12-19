import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { renovationConceptPreview, renovationShowroom } from '../src/lib/renovationPortfolio.js'
import { workProjects } from '../src/lib/workGallery.js'

test('an explicit offline design preview has four translated concepts with matching React slides', () => {
  const headings = new Set()
  for (const language of ['tr', 'en', 'de', 'ar', 'es', 'ru', 'zh', 'ja']) {
    const { images, examples, heading } = renovationConceptPreview(language)
    headings.add(heading)
    const cards = workProjects(images, language)
    assert.equal(cards.length, 4)
    for (const [index, project] of cards.entries()) {
      const example = examples[index]
      assert.equal(project.title, example.title)
      assert.equal(project.caption, example.caption)
      assert.ok(project.detailText && project.detailText === example.detailText)
      assert.equal(project.cover.url, example.cover.url)
      assert.deepEqual(project.slides.map(s => s.url), example.slides.map(s => s.url))
      for (const slide of project.slides) {
        assert.ok(existsSync(new URL('../public' + slide.url, import.meta.url)))
      }
    }
  }
  assert.equal(headings.size, 8)
})

test('published items replace every concept, preserving panel order and project grouping', () => {
  const records = [
    { title: 'A', url: 'cover.webp' },
    { visible: false, title: 'A', url: 'hidden.webp' },
    { title: 'A', url: 'detail.webp' },
    { title: 'B', url: 'b.jpg' },
  ]
  const result = renovationShowroom(records)
  assert.equal(result.examples, undefined)
  assert.deepEqual(result.images, [records[0], records[2], records[3]])
  const projects = workProjects(result.images, 'tr')
  assert.deepEqual(projects.map(project => project.title), ['A', 'B'])
  assert.equal(projects[0].slides.length, 2)
})

test('empty, unloaded, malformed and hidden media do not trigger an empty-state concept', () => {
  for (const records of [[], null, undefined, {}, 'bad data', [null], [{ url: ' ' }], [{ url: 'a.jpg', visible: false }]]) {
    assert.deepEqual(renovationShowroom(records), { images: [] })
  }
})
