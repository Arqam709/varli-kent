import test from 'node:test'
import assert from 'node:assert/strict'
import { contactAccepted, contactLinkClicked, whatsappClicked } from '../src/lib/contactEvents.js'

function browser(t, value) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'window')
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'window', previous)
    else delete globalThis.window
  })
  Object.defineProperty(globalThis, 'window', { configurable: true, value })
}

const linkClick = href => ({
  nativeEvent: {},
  detail: 1,
  target: { closest: selector => selector === 'a[href]' ? new URL(href) : null },
})

test('no queue is created and broken integrations never block contact', t => {
  const owner = {}
  browser(t, owner)
  const exercise = () => {
    contactAccepted({ success: true })
    contactLinkClicked(linkClick('tel:+123'))
    whatsappClicked({ detail: 1 })
  }
  exercise()
  assert.deepEqual(owner, {})
  let called = false
  owner.dataLayer = { push() { called = true } }
  exercise()
  assert.equal(called, false)
  owner.dataLayer = Object.freeze([])
  exercise()
  Object.defineProperty(owner, 'dataLayer', { get() { throw new Error('denied') } })
  exercise()
})

test('only confirmed submissions produce one event per response without form data', t => {
  const dataLayer = []
  browser(t, { dataLayer })
  for (const success of [false, 'true', 1, undefined, null]) contactAccepted({ success })
  assert.deepEqual(dataLayer, [])
  const accepted = { success: true, message: 'private', email: 'test@example.test' }
  contactAccepted(accepted)
  contactAccepted(accepted)
  contactAccepted({ success: true })
  assert.deepEqual(dataLayer, [{ event: 'vk_contact_success' }, { event: 'vk_contact_success' }])
})

test('public link and quote-button clicks are separate from leads, deduplicated and URL-free', t => {
  const dataLayer = []
  browser(t, { dataLayer })
  const phone = linkClick('tel:+123')
  const wa = linkClick('https://wa.me/123?text=private')
  contactLinkClicked(phone)
  contactLinkClicked({ ...phone })
  contactLinkClicked(wa)
  whatsappClicked(wa)
  whatsappClicked({ detail: 0 }) // Keyboard activation of the quote button.
  contactLinkClicked({ ...linkClick('tel:+123'), detail: 2 })
  contactLinkClicked({ ...linkClick('https://wa.me/123'), defaultPrevented: true })
  contactLinkClicked(linkClick('https://wa.me.example.test/'))
  contactLinkClicked(linkClick('https://example.test/?target=https://wa.me/123'))
  contactLinkClicked(linkClick('mailto:private@example.test'))
  contactLinkClicked({ target: {} })
  assert.deepEqual(dataLayer, [
    { event: 'vk_phone_click' }, { event: 'vk_whatsapp_click' }, { event: 'vk_whatsapp_click' },
  ])
})
