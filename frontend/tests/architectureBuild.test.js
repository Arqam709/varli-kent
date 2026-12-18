import assert from 'node:assert/strict'
import test from 'node:test'
import { architectureMetrics, buildingGuide, constructionLayers } from '../src/lib/architectureBuild.js'
import { plotBrief, plotMessage } from '../src/lib/serviceBrief.js'

const languages = ['tr','en','de','ar','es','ru','zh','ja']

test('the architecture strip is opt-in for approved release values', () => {
  for (const language of languages) {
    for (const invalid of ['', undefined, '12,345,6', '5,123,9,101', '0,400,6,98']) {
      assert.deepEqual(architectureMetrics(language, invalid, false), [])
    }
    const preview = architectureMetrics(language, '', true)
    const live = architectureMetrics(language, '105,56700,12,96', false)
    assert.deepEqual(preview.map(x => x.number), [200, 85000, 10, 97])
    assert.deepEqual(live.map(x => x.number), [105, 56700, 12, 96])
    assert.equal(live[1].unit, 'm²')
    assert.equal(live[3].percent, true)
    assert.equal(new Set(live.map(x => x.label)).size, 4)
  }
})

test('architecture enquiries carry only supplied details in editable message text', () => {
  for (const language of languages) {
    const { fields, intro } = plotBrief(language)
    assert.deepEqual(fields.map(x => x.name), ['province','district','neighbourhood','block','parcel','area','building'])
    assert.ok(fields.every(x => x.label && x.mode))
    const fieldsWithValues = fields.map(({label}, i) => ({
      dataset: { caption: label }, value: [' İstanbul ', 'Beylikdüzü','Gürpınar','   ','152','450,30','Villa'][i],
    }))
    const text = plotMessage({dataset: {intro}, querySelectorAll: () => fieldsWithValues})
    assert.equal(text.split('\n').length, 7)
    assert.ok(text.startsWith(intro))
    assert.match(text, /İstanbul\n/)
    assert.match(text, /450,30/)
    assert.ok(!text.includes(fields[3].label + ' · '))
    assert.ok(text.endsWith('Villa'))
  }
})

test('each step has a distinct building diagram and a localised caption', () => {
  const layers = constructionLayers()
  const geometry = new Set()
  for (let i = 0; i < 8; i++) {
    const faces = layers.filter(layer => layer.from <= i && i <= layer.to).flatMap(layer => layer.faces)
    assert.ok(faces.length > 10 && faces.every(x => /^M[\d,. Z]+$/.test(x.d)))
    geometry.add(JSON.stringify(faces))
  }
  assert.equal(geometry.size, 8)
  for (const language of languages) {
    const { steps, intro } = buildingGuide(language)
    assert.equal(steps.length, 8)
    assert.ok(steps.every(([label,text]) => label.trim() && text.trim()))
    if (language !== 'en') assert.notEqual(intro, buildingGuide('en').intro)
  }
})
