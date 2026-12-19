import test from 'node:test'
import assert from 'node:assert/strict'
import catalog, { visitorCodes } from '../src/locales/publicCatalog.js'
import {
  chosenFinish, customFinish, interiorMessage, renovationMessage, studioPage,
} from '../src/lib/interiorStudio.js'

test('custom choices accept six hex digits and survive a delayed CMS response', () => {
  const wall = customFinish(' 7a8deF ')
  assert.deepEqual(wall, { custom: true, color: '#7A8DEF', label: '#7A8DEF' })
  assert.deepEqual(customFinish('#7A8DEF'), wall)
  assert.deepEqual(chosenFinish([{ color: wall.color, label: 'Slate' }], wall), wall)
  for (const invalid of [undefined, null, '', 123456, '#abc', '#12345678', '##abcdef', '#GG1234', 'red', 'url(image)']) {
    assert.equal(customFinish(invalid), null)
  }
})

test('all visitor languages have ten styles, four services per studio and localised quotes', () => {
  for (const lang of visitorCodes) {
    const i = studioPage(catalog[lang].interiorPage, lang, 'interior')
    const r = studioPage(catalog[lang].renovationPage, lang, 'renovation')
    const styles = Object.values(i.styles)
    assert.equal(styles.length, 10, lang)
    assert.equal(new Set(styles.map(style => style.label)).size, 10, lang)
    assert.ok(styles.every(style => style.label && style.materials), lang)
    assert.ok(i.styleCount && i.stylesFilterHint, lang)
    for (const page of [i, r]) {
      assert.ok(page.customLabel, lang)
      assert.equal(page.services.length, 4, lang)
      assert.ok(page.services.every(({ title, desc }) => title && desc), lang)
    }
    const style = i.styles.bohemian.label
    const wall = customFinish('#223344').label
    const floor = customFinish('#DDDDDD').label
    const draft = interiorMessage(i, 'A', style, wall, floor)
    assert.ok(draft.includes(style) && draft.includes(wall) && draft.includes(floor), lang)
    const renovation = renovationMessage(r, 'B', '#223355', wall, floor, r.lightingMoods[0])
    assert.ok(renovation.includes('#223355') && renovation.includes(wall) && renovation.includes(floor), lang)
    assert.ok(renovation.includes(r.lightingMoods[0]), lang)
    assert.doesNotMatch(renovation + draft, /undefined|null/)
  }
})

test('wall cabinets and base cabinets have distinct names and message lines in every locale', () => {
  for (const [lang, dictionary] of Object.entries(catalog)) {
    const page = studioPage(dictionary.renovationPage, lang, 'renovation')
    assert.ok(page.upperLabel && page.materialLabel && page.oakLabel, lang)
    assert.notEqual(page.upperLabel, page.materialLabel)
    const text = renovationMessage(page, 'Hello', '#AABBCC', 'W', 'F', page.lightingMoods[0], '#BB5500')
    assert.deepEqual(text.split('\n').slice(3, 5), [page.upperLabel + ' · #BB5500', page.materialLabel + ' · #AABBCC'])
    assert.doesNotMatch(text, /null|undefined/)
    assert.ok(!renovationMessage(page, 'Hello', 'A', 'B', 'C', 'D').includes(page.upperLabel))
  }
})
