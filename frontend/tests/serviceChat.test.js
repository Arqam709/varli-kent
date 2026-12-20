import test from 'node:test'
import assert from 'node:assert/strict'
import catalog from '../src/locales/publicCatalog.js'
import { chatConfig, serverPageKey, renewalPath, serviceChatPages } from '../src/lib/chatPages.js'
import { buildingGuide } from '../src/lib/architectureBuild.js'
import { studioPage } from '../src/lib/interiorStudio.js'
import { planServiceTurn } from '../src/lib/serviceChat.js'

const ask = (message, page = 'home', previous, language = 'tr', filters = {}) =>
  planServiceTurn({ page, message, previous, language, filters, t: catalog[language] })

test('home and the renewal page use existing chat API keys', () => {
  assert.equal(serverPageKey('home'), 'contact')
  assert.equal(serverPageKey('renewal'), 'construction')
  for (const page of [...serviceChatPages, 'properties', 'contact']) assert.equal(serverPageKey(page), page)
})

test('the home and service assistant can prepare a quote in every supported interface language', () => {
  for (const [lang, t] of Object.entries(catalog)) {
    const home = chatConfig('home', t, lang)
    assert.equal(home.quickQuestions.length, 7)
    for (const [i, topic] of [...serviceChatPages, 'renewal', 'exchange', 'realestate'].entries()) {
      const reply = ask(home.quickQuestions[i], 'home', null, lang)
      assert.equal(reply?.topic, topic, lang + ' ' + topic)
      assert.ok(reply.text && reply.label && reply.guide)
      assert.doesNotMatch(reply.text, /undefined|NaN|\[object Object\]/)
      assert.ok(!reply.askServer)
      if (serviceChatPages.includes(topic)) assert.equal(reply.to, '/contact?interest=' + topic)
      if (topic === 'renewal' || topic === 'exchange') {
        assert.equal(reply.to, renewalPath + '#renewal-form')
        assert.equal(reply.state.parcelIntent, topic === 'exchange' ? 'land' : 'urban')
      }
    }
  }
})

test('Turkish follow-ups carry the current service and switch to other projects explicitly', () => {
  const kitchen = ask('Mutfak tadilatı yapıyor musunuz?')
  assert.match(kitchen.text, /tezgâh/)
  assert.equal(kitchen.askServer, false)
  const next = ask('Peki 12 m² ne kadar tutar?', 'home', kitchen)
  assert.equal(next.topic, 'renovation')
  assert.match(next.text, /Fiyat ve süre/)
  assert.doesNotMatch(next.text, /₺|TL/)
  assert.equal(next.to, '/contact?interest=renovation')
  const design = ask('İÇ MİMARLIK için 3D görseller sunuyor musunuz?', 'home', next)
  assert.equal(design.topic, 'interior_design')
  assert.match(design.text, /malzeme/)
  assert.equal(ask('Ruhsat projesi de çiziyor musunuz?', 'home', design).topic, 'architecture')
  assert.match(ask('Şantiye takibi nasıl oluyor?').text, /ilerlemeyi/)
  const land = ask('Kat karsiligi insaat dusunuyorum')
  assert.equal(land.state.parcelIntent, 'land')
  assert.equal(ask('Hangi belgeleri getireyim?', 'home', land).state.parcelIntent, 'land')
  assert.equal(ask('Kentsel dönüşüm için maliyet ne olur?', 'home', land).state.parcelIntent, 'urban')
})

test('service topics never intercept a property search or active lead capture', () => {
  for (const search of ['Bana tadilat gerektiren satılık bir ev göster', 'Find a villa that needs renovation',
    'show more', 'Kiralık daireler', 'Kadıköy 2+1', 'new construction for sale', 'tadilat gerektiren ev var mı', 'new construction apartments near the metro']) {
    assert.equal(ask(search, 'properties', { topic: 'renovation' }), null, search)
  }
  assert.equal(ask('renovation quote', 'home', null, 'en', {pendingLead: {status:'collecting'}}), null)
  assert.equal(ask('What does your architecture service include?', 'architecture', null, 'en').askServer, true)
  assert.equal(ask('How much will it cost?', 'construction', { properties: [{ _id: 'existing' }] }, 'en'), null)
  assert.equal(ask('How much will it cost?', 'construction', null, 'en').to, '/contact?interest=construction')
})

test('service answers use the current ten style names and eight construction stages', () => {
  for (const [lang, t] of Object.entries(catalog)) {
    const styleNames = Object.values(studioPage(t.interiorPage, lang, 'interior').styles).map(s => s.label)
    const steps = buildingGuide(lang).steps.map(([title]) => title)
    assert.equal(styleNames.length, 10)
    assert.equal(steps.length, 8)
    for (const [topic, index, line] of [
      ['interior_design', 3, styleNames.join(' · ')],
      ['construction', 2, steps.join(' → ')],
    ]) {
      const question = chatConfig(topic, t, lang).quickQuestions[index]
      const reply = ask(question, topic, null, lang)
      assert.equal(reply?.topic, topic, lang + ' ' + topic)
      assert.ok(reply.text.includes(line), lang + ' ' + topic + ' ' + reply.text)
      assert.equal(reply.askServer, false)
    }
  }
})

test('Turkish follow-ups reflect current studio service headings', () => {
  for (const [question, key] of [['Tadilat süreci nasıl işliyor?', 'renovation'], ['İç mimarlık süreci nasıl işliyor?', 'interior']]) {
    const current = studioPage(catalog.tr[key + 'Page'], 'tr', key)
    const reply = ask(question)
    for (const service of current.services) assert.ok(reply.text.includes(service.title), service.title)
    assert.doesNotMatch(reply.text, /Elektrik ve su tesisatı/)
  }
})
