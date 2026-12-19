import assert from 'node:assert/strict'
import test from 'node:test'
import translations, { visitorCodes } from '../src/locales/publicCatalog.js'
import { publicWhatsApp, whatsAppUrl } from '../src/lib/whatsApp.js'
import { homeUI } from '../src/lib/homeUI.js'
import { enquiryCopy } from '../src/lib/enquiry.js'

test('WhatsApp follows the office and the current page in every visitor language', () => {
  for (const code of visitorCodes) {
    const services = translations[code].services.items
    const link = path => new URL(publicWhatsApp({ _id: 'office', whatsapp: '0533 555 99 00' }, code, path, services))
    const message = path => link(path).searchParams.get('text')
    assert.equal(link('/').pathname, '/905335559900')
    assert.equal(message('/'), enquiryCopy[code].message)
    assert.equal(message('/kentsel-donusum-kat-karsiligi'), homeUI(code).renewalMessage)
    assert.equal(message('/properties/'), homeUI(code).realEstateMessage)
    for (const [key, route] of [['architecture', '/architecture'], ['interior', '/interior-design'], ['renovation', '/renovation'], ['construction', '/construction']]) {
      assert.ok(message(route).startsWith(services[key].label))
    }
  }
})

test('contact, listing details, admin and account routes keep their own actions', () => {
  for (const route of ['/contact', '/properties/1', '/login', '/register', '/admin', '/settings', '/favourites', '/privacy', '/unknown']) {
    assert.equal(publicWhatsApp({}, 'tr', route, {}), '')
  }
})

test('draft and category survive URL encoding without adding parameters', () => {
  const details = 'Gürpınar, ada 12/1\n100 m² & #50 + 2?'
  const link = new URL(whatsAppUrl({ _id: 'x', whatsapp: '+90 533 555 99 00' }, 'İnşaat', details))
  assert.equal(link.origin + link.pathname, 'https://wa.me/905335559900')
  assert.deepEqual([...link.searchParams], [['text', 'İnşaat\n' + details]])
})

test('no WhatsApp link is invented when Site Settings have no valid number', () => {
  for (const settings of [undefined, {}, { _id: 'x' }, { _id: 'x', whatsapp: 'https://untrusted.invalid' }]) {
    assert.equal(whatsAppUrl(settings, 'İnşaat', 'Merhaba'), '')
    assert.equal(publicWhatsApp(settings, 'tr', '/', {}), '')
  }
})
