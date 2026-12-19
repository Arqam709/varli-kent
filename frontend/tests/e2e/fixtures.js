// Isolated API for the e2e suite. Every /api request is answered here and any
// request to another host is aborted, so no spec can reach a real backend,
// database, mailbox or third-party service. A spec may register its own
// page.route() afterwards; Playwright tries the most recent route first.
import { test as base, expect } from '@playwright/test'

export const settings = {
  _id: 'e2e-settings', email: 'office@example.test', phone: '+90 212 555 01 00', whatsapp: '902125550100',
  address: 'Test Mahallesi, Örnek Sokak 1, İstanbul', mapsUrl: 'https://maps.example.test/office',
  instagram: '', linkedin: '',
  showroomEnabled: { architecture: true, interior: true, construction: true, renovation: true },
}

const listing = (id, propertyType, listingType, district) => ({
  _id: id, title: `${propertyType} ${listingType}`, propertyType, listingType, district,
  price: 1000000, rooms: '2+1', beds: 2, baths: 1, sqm: 100, images: [], status: 'Available',
  description: { sourceLang: 'en', en: 'Fixture listing' }, createdAt: '2026-12-01T00:00:00Z',
})
export const properties = [
  listing('64b000000000000000000001', 'Apartment', 'Sale', 'Beylikduzu'),
  listing('64b000000000000000000002', 'Villa', 'Rent', 'Buyukcekmece'),
]

function reply(path, method) {
  if (path.startsWith('/auth/')) {
    return { status: 401, json: { success: false, message: 'Invalid email or password' } }
  }
  if (method !== 'GET') return { status: 200, json: { success: true } }
  if (path === '/settings') return { json: { success: true, settings } }
  if (path.startsWith('/page-content/')) return { json: { success: true, fields: {}, sections: {} } }
  if (path.startsWith('/showroom/')) return { json: { success: true, images: [] } }
  if (path === '/properties/areas') return { json: { success: true, areas: ['Beylikduzu', 'Buyukcekmece'] } }
  if (path === '/properties/sale') return { json: { success: true, properties: properties.filter(p => p.listingType === 'Sale') } }
  if (path === '/properties/rent') return { json: { success: true, properties: properties.filter(p => p.listingType === 'Rent') } }
  if (path === '/properties') return { json: { success: true, count: properties.length, properties } }
  if (path === '/reviews') return { json: { success: true, reviews: [] } }
  if (path === '/partners') return { json: { success: true, partners: [] } }
  if (path === '/team') return { json: { success: true, members: [] } }
  if (path === '/about') return { json: { success: true, about: {} } }
  if (path === '/projects/featured') return { json: { success: true, project: null } }
  if (path === '/contact/interests') return { json: { success: true, interests: [] } }
  return { json: { success: true } }
}

export const test = base.extend({
  page: async ({ page }, provide) => {
    await page.route('**/*', route => {
      const request = route.request()
      const url = new URL(request.url())
      if (url.pathname.startsWith('/api/')) {
        const { status = 200, json } = reply(url.pathname.slice(4), request.method())
        return route.fulfill({ status, json })
      }
      if (['localhost', '127.0.0.1'].includes(url.hostname)) return route.continue()
      return route.abort()
    })
    await provide(page)
  },
})

// For specs that assert English wording; the site itself defaults to Turkish.
export const english = page => page.addInitScript(() => {
  localStorage.setItem('vk_lang', 'en')
  localStorage.setItem('vk_lang_explicit', '1')
  localStorage.setItem('vk_lang_default_migrated', '1')
})

// WebKit (Safari) does not focus a button on click or tap, and its default Tab
// key skips links. Focus-return and Tab-order checks apply where the platform
// gives the element focus first (Chromium); the rest of each test runs everywhere.
export const focusOnClick = browserName => browserName !== 'webkit'

export { expect }
