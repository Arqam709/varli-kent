// F4: the six illustrative project examples are labelled as samples in every
// visitor language, on the homepage cards and on each example page.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { homeExamples } from '../src/lib/homeExamples.js'

const sample = {
  tr: ['Örnek çalışma', /örnek amaçlıdır/], en: ['Sample project', /sample brief with illustrative images/],
  de: ['Beispielprojekt', /Veranschaulichung/], ar: ['نموذج مشروع', /للتوضيح/], ru: ['Пример проекта', /иллюстрациями/],
  ur: ['نمونہ منصوبہ', /وضاحت کے لیے/],
  es: ['Proyecto de ejemplo', /ejemplo.*ilustrativ/i], zh: ['示例项目', /示例.*仅供参考/], ja: ['事例サンプル', /サンプル.*イメージ/],
}

for (const [language, [label, intro]] of Object.entries(sample)) {
  test(`${language}: the examples say they are samples with illustrative images`, () => {
    const examples = homeExamples(language)
    assert.equal(examples.label, label)
    assert.match(examples.intro, intro)
  })
}

test('each homepage example card and each example page carries the sample label', async () => {
  const home = await readFile(new URL('../src/pages/HomePage.jsx', import.meta.url), 'utf8')
  const cards = home.slice(home.indexOf('examples.items.map('), home.indexOf('{projects.length > 0 && <div className="vk-published">'))
  assert.match(cards, /<p>\{examples\.label\} · \{t\.services\.items\[item\.service\]\.label\}<\/p>/)
  const page = await readFile(new URL('../src/pages/HomeExamplePage.jsx', import.meta.url), 'utf8')
  assert.match(page, /\{examples\.label\} · \{category\}/)
  assert.match(page, /<figcaption>\{examples\.intro\}<\/figcaption>/)
})
