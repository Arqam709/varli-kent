import { renewalCopy } from './renewalCopy.js'

export const serviceChatPages = ['architecture', 'interior_design', 'renovation', 'construction']
export const publicChatPages = [...serviceChatPages, 'home', 'contact', 'renewal']
export const renewalPath = '/kentsel-donusum-kat-karsiligi'

// The browser has separate transcripts for these pages. Keep the established
// server vocabulary so the app, saved conversations and /chat agree.
export function serverPageKey(page) {
  if (page === 'home') return 'contact'
  if (page === 'renewal') return 'construction'
  return page
}

export const catalogueKey = topic => topic === 'interior_design' ? 'interior' : topic

export function chatConfig(page, t, language) {
  const pages = t.chatbot.pages
  if (page === 'renewal') {
    const renewal = renewalCopy(language)
    return {
      welcome: renewal.intro,
      placeholder: renewal.formTitle,
      quickQuestions: [...renewal.intents, renewal.processTitle, renewal.cta],
      subtitle: renewal.heading,
    }
  }
  if (page === 'home') {
    const items = t.services.items
    return {
      ...pages.contact,
      subtitle: t.nav.services,
      quickQuestions: [
        ...serviceChatPages.map(key => items[catalogueKey(key)].label),
        ...renewalCopy(language).intents, items.realestate.label,
      ],
    }
  }
  if (page === 'contact') return { ...pages.contact, subtitle: t.nav.contact }
  if (serviceChatPages.includes(page)) {
    return {
      ...pages[page === 'interior_design' ? 'interiorDesign' : page],
      subtitle: t.services.items[catalogueKey(page)].label,
    }
  }
  if (page.startsWith('/properties/')) return pages.propertyDetail
  return (page === 'sale' || page === 'rent' ? pages[page] : pages.default)
}
