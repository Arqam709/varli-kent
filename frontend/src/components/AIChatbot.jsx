import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { C } from '../contexts/ThemeContext'
import { useChat } from '../contexts/ChatContext'
import { useAuth } from '../contexts/AuthContext'
import DataNotice from './DataNotice'
import { useLanguage } from '../contexts/LanguageContext'
import { propertyTypeLabel } from '../lib/enumLabels'

const HistoryIcon = () => (
  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
)

// Directional: visually points "back" in LTR. Flipped horizontally when the
// active language is RTL (Arabic) so it still reads as "back" rather than
// "forward" — the one icon in this file that needs this; History/Plus/Close
// are neutral glyphs and are deliberately left unflipped.
const BackIcon = ({ flip = false }) => (
  <svg
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    style={flip ? { transform: 'scaleX(-1)' } : undefined}
  >
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
  </svg>
)

const PlusIcon = () => (
  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
)

const TrashIcon = () => (
  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3M4 7h16" />
  </svg>
)

// Confirm dialog for the two destructive history actions (donor visual:
// centered card, danger-red confirm), drawn inside the chat panel with the
// widget's own theme tokens. `busy` disables both buttons while the delete is
// in flight so Cancel cannot dismiss a request that is still running.
const ChatConfirmModal = ({ message, onConfirm, onCancel, confirmLabel, cancelLabel, busy = false }) => (
  <div className="absolute inset-0 z-10 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
    <div
      role="alertdialog"
      aria-modal="true"
      aria-describedby="vk-chat-confirm-message"
      className="w-full max-w-[280px] rounded-2xl p-5 text-center shadow-2xl"
      style={{ backgroundColor: C.cardBg }}
    >
      <p id="vk-chat-confirm-message" className="text-sm leading-relaxed" style={{ color: C.textDark }}>{message}</p>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className="flex-1 rounded-xl border py-2 text-xs font-semibold uppercase tracking-wide transition hover:opacity-80 disabled:opacity-50"
          style={{ borderColor: C.border, color: C.muted }}
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className="flex-1 rounded-xl py-2 text-xs font-semibold uppercase tracking-wide text-white transition hover:opacity-90 disabled:opacity-60"
          style={{ backgroundColor: '#dc2626' }}
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  </div>
)

const EmptyHistoryIcon = () => (
  <svg className="h-10 w-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1}
      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
    />
  </svg>
)

// Maps the app's selected language to a concrete Intl locale, so date/time
// formatting follows the chosen website language rather than silently
// deferring to the browser/OS locale (the previous `undefined`-locale
// behavior).
const LOCALE_MAP = { en: 'en-US', tr: 'tr-TR', ar: 'ar', de: 'de-DE', ru: 'ru-RU', ur: 'ur-PK' }

// Same right-to-left set LanguageContext stamps on <html dir>. The panel sets
// its own `dir`, so leaving a language out here would force it back to LTR.
const RTL_LANGUAGES = ['ar', 'ur']

// Stable module-level fallback (never recreated per render) so `c` keeps a
// stable identity across renders when translations.chatbot is ever missing —
// avoids retriggering the pageConfig useMemo below on every render.
const EMPTY_CHATBOT_TRANSLATIONS = {}

// today: time ("7:15 PM") · yesterday: localized "Yesterday" · within 7 days:
// weekday ("Monday") · older: compact date ("Jul 10"). Deterministic,
// local-time based, no date library. Invalid/missing input returns ''.
// `c` is the active chatbot translation object (t.chatbot || {}).
const formatConversationTime = (dateString, language, c = {}) => {
  if (!dateString) return ''

  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return ''

  const locale = LOCALE_MAP[language] || LOCALE_MAP.en

  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const dayDiff = Math.round((startOfToday - startOfDate) / (1000 * 60 * 60 * 24))

  if (dayDiff === 0) {
    return date.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' })
  }
  if (dayDiff === 1) {
    return c.history?.yesterday || 'Yesterday'
  }
  if (dayDiff > 1 && dayDiff < 7) {
    return date.toLocaleDateString(locale, { weekday: 'long' })
  }
  return date.toLocaleDateString(locale, { month: 'short', day: 'numeric' })
}

// Turkish drops the plural suffix after a numeral ("2 mesaj", not "2
// mesajlar") and Arabic's history row stays a simple, professional-neutral
// count rather than implementing full Arabic plural-category grammar (dual/
// paucal/plural forms) — both are deliberate, not oversights: the catalogue
// supplies messageSingular/messagePlural per language, and for tr/ar those
// two values are intentionally identical.
const formatMessageCount = (count, c = {}) => {
  const safeCount = Number.isFinite(count) ? count : 0
  const singular = c.history?.messageSingular || 'message'
  const plural = c.history?.messagePlural || 'messages'
  return `${safeCount} ${safeCount === 1 ? singular : plural}`
}

export default function AIChatbot() {
  const [input, setInput] = useState('')
  const location = useLocation()
  const { user, isLoggedIn } = useAuth()
  const { language, t } = useLanguage()

  // Frontend-owned chatbot strings only — backend reply text (msg.text,
  // matchReason) is untouched in this phase and must keep rendering exactly
  // as received.
  const c = t.chatbot || EMPTY_CHATBOT_TRANSLATIONS
  const isRTL = RTL_LANGUAGES.includes(language)

  const {
    open,
    loading,
    selectedConversationId,
    conversations,
    conversationsLoading,
    conversationsError,
    transcriptLoading,
    transcriptError,
    openChat,
    closeChat,
    resetChat,
    syncWelcomeLanguage,
    startNewConversation,
    getMessages,
    sendMessage,
    loadConversations,
    loadConversation,
    // CURRENT ChatContext owns deletion end to end (network, list state,
    // pagination and selected-transcript clearing). The donor called these
    // with (pageKey, id, welcome); CURRENT's signatures are
    // deleteConversation(id) and deleteAllConversations() — CURRENT wins.
    deleteConversation,
    deleteAllConversations,
  } = useChat()

  const [activeScreen, setActiveScreen] = useState('chat')
  // { type: 'one', conversationId } or { type: 'all' }. One piece of state
  // for both destructive actions, so the confirm dialog has a single source.
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const pageKey = useMemo(() => {
    const path = location.pathname

    if (path.startsWith('/properties/')) return path
    if (path === '/properties') return 'properties'
    if (path === '/sale') return 'sale'
    if (path === '/rent') return 'rent'
    // Wave 11C — service pages. The key is not always the path: the route is
    // /interior-design but the key is interior_design, matching the value
    // routes/chat.js's SERVICE_PAGE_KEYS expects.
    if (path === '/architecture') return 'architecture'
    if (path === '/construction') return 'construction'
    if (path === '/renovation') return 'renovation'
    if (path === '/interior-design') return 'interior_design'
    if (path === '/contact') return 'contact'

    return 'hidden'
  }, [location.pathname])

  const userIsLoggedIn =
    typeof isLoggedIn === 'function'
      ? isLoggedIn()
      : Boolean(isLoggedIn || user)

  // Property Details (/properties/:id) is deliberately NOT in this allow-list
  // — the chatbot should not appear there (that page has its own contact
  // form). pageKey itself still resolves to the literal path on that route
  // (see the useMemo above) so the rest of the infrastructure (backend
  // pageKey support, chatLeadFlow.js's resolvePropertyFromPage, the
  // propertyDetail translation config) stays intact and this can be
  // restored later by just re-adding the clause below.
  //
  // Wave 11C adds the four service pages and /contact — the visitor reading
  // /renovation is the one most likely to ask what renovation includes, and
  // there is now a curated answer for that. The backend's own gate
  // (routes/chat.js SERVICE_PAGE_KEYS) accepts exactly these same keys.
  const chatbotAllowed =
    pageKey === 'properties' ||
    pageKey === 'sale' ||
    pageKey === 'rent' ||
    pageKey === 'architecture' ||
    pageKey === 'construction' ||
    pageKey === 'renovation' ||
    pageKey === 'interior_design' ||
    pageKey === 'contact'

  const pageConfig = useMemo(() => {
    const pages = c.pages || {}
    const fallback = { welcome: '', quickQuestions: [], placeholder: '' }

    if (pageKey === 'sale') return pages.sale || fallback
    if (pageKey === 'rent') return pages.rent || fallback
    // Wave 11C. Without these the service pages would fall through to
    // pages.default, whose welcome asks for a budget and district — which
    // would steer a visitor on /renovation away from the very question this
    // wave taught the bot to answer.
    if (pageKey === 'architecture') return pages.architecture || fallback
    if (pageKey === 'construction') return pages.construction || fallback
    if (pageKey === 'renovation') return pages.renovation || fallback
    if (pageKey === 'interior_design') return pages.interiorDesign || fallback
    if (pageKey === 'contact') return pages.contact || fallback
    if (pageKey.startsWith('/properties/')) return pages.propertyDetail || fallback

    return pages.default || fallback
    // `c` changes identity whenever `language` changes (t = translations[language]),
    // so depending on it here is what makes pageConfig re-derive in the new
    // language — including a not-yet-started chat's welcome text (see the
    // resetChat effect below), while an already-active conversation's past
    // messages are untouched, since that effect only reseeds when empty.
  }, [pageKey, c])

  const messages = getMessages(pageKey)

  useEffect(() => {
    if (!userIsLoggedIn || !chatbotAllowed) return

    if (messages.length === 0) {
      resetChat(pageKey, pageConfig.welcome)
    }
  }, [
    userIsLoggedIn,
    chatbotAllowed,
    pageKey,
    pageConfig.welcome,
    messages.length,
  ])

  // Keeps an untouched welcome message following the currently selected
  // website language, for the ACTIVE page only — syncWelcomeLanguage itself
  // is a no-op unless the page's bucket still contains exactly the single
  // isWelcome message, so this never touches a real, already-started
  // conversation, and never affects any other page's bucket.
  useEffect(() => {
    if (!userIsLoggedIn || !chatbotAllowed) return

    syncWelcomeLanguage(pageKey, pageConfig.welcome)
  }, [userIsLoggedIn, chatbotAllowed, pageKey, pageConfig.welcome])

  const handleSend = async (quickText) => {
    const text = quickText || input.trim()

    if (!text || loading) return

    await sendMessage(pageKey, text)
    setInput('')
  }

  const handleOpenHistory = () => {
    setActiveScreen('history')
    loadConversations()
  }

  const handleBackToChat = () => {
    setActiveScreen('chat')
  }

  // The close button, not closeChat() itself (unchanged, still owned by
  // ChatContext) — this is the "AIChatbot-side" place to make closing
  // preserve the least-surprising behavior: reopening always lands back on
  // the Chat screen, without touching messages or selectedConversationId.
  const handleClose = () => {
    setActiveScreen('chat')
    closeChat()
  }

  const handleStartNewFromHistory = () => {
    startNewConversation(pageKey, pageConfig.welcome)
    setActiveScreen('chat')
  }

  // stopPropagation is what keeps the trash icon from also opening the row.
  const handleRequestDeleteOne = (e, conversationId) => {
    e.stopPropagation()
    setPendingDelete({ type: 'one', conversationId })
  }

  const handleRequestDeleteAll = () => {
    setPendingDelete({ type: 'all' })
  }

  const handleCancelDelete = () => {
    setPendingDelete(null)
  }

  const handleConfirmDelete = async () => {
    // Guard, not just a disabled button: a double tap can land two presses
    // before React re-renders the disabled state.
    if (!pendingDelete || deleting) return

    setDeleting(true)
    try {
      if (pendingDelete.type === 'all') {
        await deleteAllConversations()
      } else {
        await deleteConversation(pendingDelete.conversationId)
      }
    } catch {
      // ChatContext already reports failures through its own error state and
      // leaves the list untouched on a failed delete; there is nothing useful
      // to add here beyond not crashing the panel.
    } finally {
      setDeleting(false)
      setPendingDelete(null)
    }
  }

  const handleSelectConversation = async (conversation) => {
    if (transcriptLoading) return

    const result = await loadConversation(pageKey, conversation._id)

    if (result.success) {
      setActiveScreen('chat')
    }
  }

  // IMPORTANT:
  // This return must stay AFTER all hooks above.
  // Otherwise React will show "Rendered more hooks than during previous render".
  if (!userIsLoggedIn || !chatbotAllowed) {
    return null
  }

  return (
    <>
      {!open && (
        <button
          onClick={openChat}
          dir={isRTL ? 'rtl' : 'ltr'}
          className="fixed bottom-6 right-4 sm:right-6 z-[9998] flex items-center gap-3 rounded-full px-4 sm:px-5 py-3.5 text-xs font-semibold uppercase tracking-widest shadow-2xl transition-all duration-300 hover:-translate-y-1"
          style={{
            // --vk-green-brand is the theme token meant for fills under light
            // text; --vk-green is a pale step in most themes (down to ~1.2:1).
            backgroundColor: C.accent,
            color: C.textLight,
            border: `1px solid ${C.gold}`,
          }}
        >
          <span
            className="flex h-8 w-8 items-center justify-center rounded-full text-sm"
            style={{
              backgroundColor: 'rgba(255,255,255,0.14)',
              color: C.gold,
            }}
          >
            ✦
          </span>

          <span className="hidden sm:inline">{c.toggleButton || 'Ask VarliKent'}</span>
        </button>
      )}

      {open && (
        <div
          dir={isRTL ? 'rtl' : 'ltr'}
          data-chat-window=""
          className="fixed bottom-6 right-4 sm:right-6 z-[9998] flex h-[540px] w-[380px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl shadow-2xl"
          style={{
            backgroundColor: C.cardBg,
            border: `1px solid ${C.border}`,
          }}
        >
          {/* Header */}
          <div
            className="relative px-5 py-5"
            style={{
              backgroundColor: C.charcoal,
              borderBottom: `1px solid ${C.gold}`,
            }}
          >
            <div
              className="absolute inset-0 opacity-30"
              style={{
                background:
                  'radial-gradient(ellipse at top right, rgba(var(--vk-green-rgb), 0.35), transparent 55%)',
              }}
            />

            <div className="relative flex items-start justify-between gap-4">
              <div>
                {activeScreen === 'history' ? (
                  <h3
                    className="text-sm font-semibold tracking-[0.2em]"
                    style={{
                      color: C.textLight,
                      fontFamily: 'Cinzel, serif',
                    }}
                  >
                    {c.header?.conversationsTitle || 'Conversations'}
                  </h3>
                ) : (
                  <>
                    <p
                      className="mb-1 text-[10px] font-semibold uppercase tracking-[0.35em]"
                      style={{ color: C.gold }}
                    >
                      {c.header?.advisor || 'AI Advisor'}
                    </p>

                    <h3
                      className="text-sm font-semibold tracking-[0.2em]"
                      style={{
                        color: C.textLight,
                        fontFamily: 'Cinzel, serif',
                      }}
                    >
                      {c.header?.assistantName || 'VarliKent Assistant'}
                    </h3>

                    <p className="mt-1 text-xs" style={{ color: C.muted }}>
                      {c.header?.propertyFinder || 'Property Finder'}
                    </p>
                  </>
                )}
              </div>

              <div className="flex gap-2">
                {activeScreen === 'chat' ? (
                  <button
                    type="button"
                    onClick={handleOpenHistory}
                    className="flex h-8 w-8 items-center justify-center rounded-full outline-none transition hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2"
                    style={{
                      color: C.textLight,
                      border: `1px solid rgba(255,255,255,0.18)`,
                      outlineColor: C.gold,
                    }}
                    aria-label={c.aria?.openHistory || 'Conversation history'}
                  >
                    <HistoryIcon />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleBackToChat}
                    className="flex h-8 w-8 items-center justify-center rounded-full outline-none transition hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2"
                    style={{
                      color: C.textLight,
                      border: `1px solid rgba(255,255,255,0.18)`,
                      outlineColor: C.gold,
                    }}
                    aria-label={c.aria?.backToChat || 'Back to chat'}
                  >
                    <BackIcon flip={isRTL} />
                  </button>
                )}

                {activeScreen === 'chat' && (
                  <button
                    type="button"
                    onClick={() => startNewConversation(pageKey, pageConfig.welcome)}
                    className="hidden sm:flex h-8 items-center justify-center rounded-full px-3 text-[10px] uppercase tracking-widest outline-none transition hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2"
                    style={{
                      color: C.textLight,
                      border: `1px solid rgba(255,255,255,0.18)`,
                      outlineColor: C.gold,
                    }}
                    aria-label={c.aria?.startNewConversation || 'Start a new conversation'}
                  >
                    {c.actions?.newChatShort || 'New'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleClose}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-sm outline-none transition hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{
                    color: C.textLight,
                    border: `1px solid rgba(255,255,255,0.18)`,
                    outlineColor: C.gold,
                  }}
                  aria-label={c.aria?.closeChat || 'Close chat'}
                >
                  ✕
                </button>
              </div>
            </div>
          </div>

          {activeScreen === 'history' ? (
            <div className="flex flex-1 flex-col overflow-hidden">
              {/* Pinned New Chat action — a sibling of the scroll container
                  below, not inside it, so it never scrolls away. */}
              <div className="flex" style={{ backgroundColor: C.cardBg, borderBottom: `1px solid ${C.border}` }}>
                <button
                  type="button"
                  onClick={handleStartNewFromHistory}
                  aria-label={c.aria?.startNewConversation || 'Start a new conversation'}
                  className="flex flex-1 items-center justify-center gap-2 px-4 py-3 text-sm font-semibold uppercase tracking-widest outline-none transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
                  style={{ color: C.textLight, backgroundColor: C.deepGreen, outlineColor: C.gold }}
                >
                  <PlusIcon />
                  <span>{c.actions?.newChat || 'New Chat'}</span>
                </button>

                {/* Only offered when there is actually something to delete —
                    and never while the list is still loading or errored, so
                    the control cannot act on a list nobody has seen. */}
                {!conversationsLoading && !conversationsError && conversations.length > 0 && (
                  <button
                    type="button"
                    onClick={handleRequestDeleteAll}
                    aria-label={c.aria?.deleteAllConversations || 'Delete all conversations'}
                    className="flex items-center justify-center gap-1 px-3 text-[11px] font-semibold uppercase tracking-widest outline-none transition hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
                    style={{ color: '#dc2626', outlineColor: C.gold, borderLeft: `1px solid ${C.border}` }}
                  >
                    <TrashIcon />
                    <span className="hidden sm:inline">{c.actions?.deleteAll || 'Delete All'}</span>
                  </button>
                )}
              </div>

              {/* Scrollable rows only */}
              <div className="vk-scroll-gold flex-1 overflow-y-auto overflow-x-hidden" style={{ backgroundColor: C.softWhite }}>
                {conversationsLoading && (
                  <p className="px-4 py-8 text-center text-sm" style={{ color: C.muted }}>
                    {c.history?.loading || 'Loading conversations...'}
                  </p>
                )}

                {!conversationsLoading && conversationsError && (
                  <div className="flex flex-col items-center gap-3 px-6 py-8 text-center">
                    <p className="text-sm" style={{ color: C.muted }}>
                      {c.history?.error || "Couldn't load conversations."}
                    </p>
                    <button
                      type="button"
                      onClick={loadConversations}
                      className="rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-widest outline-none transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
                      style={{ backgroundColor: C.deepGreen, color: C.textLight, outlineColor: C.gold }}
                    >
                      {c.actions?.retry || 'Retry'}
                    </button>
                  </div>
                )}

                {!conversationsLoading && !conversationsError && conversations.length === 0 && (
                  <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
                    <span style={{ color: C.border }}>
                      <EmptyHistoryIcon />
                    </span>
                    <p className="text-sm font-semibold" style={{ color: C.textDark }}>
                      {c.history?.empty || 'No saved conversations yet'}
                    </p>
                    <p className="text-xs" style={{ color: C.muted }}>
                      {c.history?.emptyDesc || 'Start chatting and your conversations will appear here.'}
                    </p>
                  </div>
                )}

                {!conversationsLoading && !conversationsError && conversations.length > 0 && (
                  <div>
                    {conversations.map((conversation) => {
                      const isActive = conversation._id === selectedConversationId
                      // TODO: once ChatConversation gains a real `title` field,
                      // prefer conversation.title here, falling back to
                      // lastMessage.text — do not fabricate one in the meantime.
                      const mainText = conversation.lastMessage?.text?.trim() || c.history?.fallbackTitle || 'Property conversation'
                      const metaText = `${formatMessageCount(conversation.messageCount, c)} · ${formatConversationTime(conversation.lastActivityAt, language, c)}`

                      // A div with button semantics rather than a <button>: the
                      // row now contains its own delete <button>, and a button
                      // inside a button is invalid HTML. Keyboard activation is
                      // restored explicitly below. (Donor structure.)
                      return (
                        <div
                          role="button"
                          tabIndex={transcriptLoading ? -1 : 0}
                          key={conversation._id}
                          onClick={() => !transcriptLoading && handleSelectConversation(conversation)}
                          onKeyDown={(e) => {
                            if ((e.key === 'Enter' || e.key === ' ') && !transcriptLoading) {
                              e.preventDefault()
                              handleSelectConversation(conversation)
                            }
                          }}
                          aria-label={`${c.aria?.openConversation || 'Open conversation'}: ${mainText}, ${metaText}${isActive ? (c.aria?.currentConversationSuffix || ', current conversation') : ''}`}
                          className={`flex w-full items-start gap-2 px-4 py-3 text-left outline-none transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-[-2px] cursor-pointer ${transcriptLoading ? 'cursor-not-allowed opacity-50' : ''}`}
                          style={{
                            borderBottom: `1px solid ${C.border}`,
                            borderLeft: isActive ? `3px solid ${C.deepGreen}` : '3px solid transparent',
                            backgroundColor: isActive ? 'rgba(var(--vk-green-rgb), 0.10)' : 'transparent',
                            outlineColor: C.gold,
                          }}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <p
                                className="min-w-0 flex-1 line-clamp-2 break-words text-sm leading-snug"
                                style={{ color: C.textDark, fontWeight: isActive ? 600 : 500 }}
                              >
                                {mainText}
                              </p>

                              {isActive && (
                                <span
                                  className="shrink-0 rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide"
                                  style={{ backgroundColor: C.deepGreen, color: C.textLight }}
                                >
                                  {c.history?.current || 'Current'}
                                </span>
                              )}
                            </div>

                            <p className="mt-1 truncate text-[11px]" style={{ color: C.muted }}>
                              {metaText}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => handleRequestDeleteOne(e, conversation._id)}
                            aria-label={`${c.aria?.deleteConversation || 'Delete conversation'}: ${mainText}`}
                            className="shrink-0 rounded-full p-1.5 outline-none transition hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2"
                            style={{ color: C.muted, outlineColor: C.gold }}
                          >
                            <TrashIcon />
                          </button>
                        </div>
                      )
                    })}
                  </div>
                )}

                {transcriptLoading && (
                  <p className="px-4 py-4 text-center text-sm" style={{ color: C.muted }}>
                    {c.transcript?.loading || 'Loading conversation...'}
                  </p>
                )}

                {transcriptError && (
                  <p className="px-4 py-4 text-center text-sm" style={{ color: '#b91c1c' }}>
                    {c.transcript?.error || "Couldn't load this conversation."}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <>
          {/* Messages */}
          <div
            data-chat-messages=""
            className="vk-scroll-gold flex-1 space-y-4 overflow-y-auto px-4 py-5"
            style={{ backgroundColor: C.softWhite }}
          >
            {messages.map((msg, index) => {
              const isUser = msg.role === 'user'

              return (
                <div
                  key={index}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className="max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm"
                    style={{
                      backgroundColor: isUser ? C.accent : C.cardBg,
                      color: isUser ? C.textLight : C.textDark,
                      border: isUser ? 'none' : `1px solid ${C.border}`,
                    }}
                  >
                    {/* dir="auto" only — content-based direction detection for
                        mixed-language text. msg.text itself is untouched:
                        backend replies stay exactly as received. */}
                    <p className="whitespace-pre-line" dir="auto">{msg.text}</p>

                    {!isUser && msg.properties?.length > 0 && (
                      <div className="mt-3 space-y-3">
                        {msg.properties.map((property) => {
                          // Restored (saved) properties only ever carry the
                          // lightweight populate fields — beds/baths/sqm are
                          // simply absent, not zero. Render each part only
                          // when it's actually present (`!= null` covers
                          // both undefined and null while still allowing a
                          // genuine 0, e.g. a studio with 0 bedrooms).
                          const propertyDetailParts = [
                            property.beds != null && `${property.beds} ${c.propertyCard?.bedrooms || 'bedrooms'}`,
                            property.baths != null && `${property.baths} ${c.propertyCard?.bathrooms || 'bathrooms'}`,
                            property.sqm != null && `${property.sqm} ${c.propertyCard?.sqm || 'm²'}`,
                          ].filter(Boolean)

                          return (
                          <div
                            key={property._id}
                            className="overflow-hidden rounded-xl"
                            style={{
                              backgroundColor: C.softWhite,
                              border: `1px solid ${C.border}`,
                            }}
                          >
                            {(property.mainImage || property.images?.[0]) && (
                              <img
                                src={property.mainImage || property.images[0]}
                                alt={property.title}
                                className="h-28 w-full object-cover"
                              />
                            )}

                            <div className="p-3">
                              {/* dir="auto" — property titles/descriptions are
                                  not translated (database content, untouched
                                  in this phase); this only lets the browser's
                                  bidi algorithm read Latin/Turkish text
                                  correctly when the surrounding panel is RTL. */}
                              <p
                                className="text-xs font-semibold uppercase tracking-wide"
                                style={{ color: C.textDark }}
                                dir="auto"
                              >
                                {property.title}
                              </p>

                              <p
                                className="mt-1 text-[11px]"
                                style={{ color: C.muted }}
                                dir="auto"
                              >
                                {property.district}, {c.propertyCard?.istanbul || 'Istanbul'} ·{' '}
                                {propertyTypeLabel(property.propertyType, language)} ·{' '}
                                {property.listingType === 'Rent'
                                  ? c.propertyCard?.forRent || 'For Rent'
                                  : c.propertyCard?.forSale || 'For Sale'}
                              </p>

                              {propertyDetailParts.length > 0 && (
                                <p
                                  className="mt-1 text-[11px]"
                                  style={{ color: C.muted }}
                                >
                                  {propertyDetailParts.join(' · ')}
                                </p>
                              )}

                              <p
                                className="mt-2 text-xs font-semibold"
                                style={{ color: C.accent }}
                              >
                                {property.priceLabel || property.price}
                              </p>

                              {property.matchReason && (
                                <p
                                  className="mt-2 text-[11px] italic leading-snug"
                                  style={{ color: C.muted }}
                                  dir="auto"
                                >
                                  {property.matchReason}
                                </p>
                              )}

                              <Link
                                to={`/properties/${property._id}`}
                                onClick={closeChat}
                                className="mt-3 inline-flex rounded-full px-3 py-2 text-[10px] font-semibold uppercase tracking-widest"
                                style={{
                                  backgroundColor: C.accent,
                                  color: C.textLight,
                                }}
                              >
                                {c.propertyCard?.viewProperty || 'View Property'}
                              </Link>
                            </div>
                          </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}

            {loading && (
              <div className="flex justify-start">
                <div
                  className="rounded-2xl px-4 py-3 text-sm"
                  style={{
                    backgroundColor: C.cardBg,
                    color: C.muted,
                    border: `1px solid ${C.border}`,
                  }}
                >
                  {c.thinking || 'Thinking...'}
                </div>
              </div>
            )}
          </div>

          {/* Quick questions */}
          <div
            className="px-4 py-3"
            style={{
              backgroundColor: C.cardBg,
              borderTop: `1px solid ${C.border}`,
            }}
          >
            <DataNotice purpose="chat" />
            <div className="vk-scroll-gold flex gap-2 overflow-x-auto pb-1" dir={isRTL ? 'rtl' : 'ltr'}>
              {pageConfig.quickQuestions.map((question) => (
                <button
                  key={question}
                  onClick={() => handleSend(question)}
                  disabled={loading}
                  className="whitespace-nowrap rounded-full px-3 py-2 text-[11px] transition hover:opacity-80 disabled:opacity-50"
                  style={{
                    color: C.textDark,
                    border: `1px solid ${C.border}`,
                    backgroundColor: C.softWhite,
                  }}
                >
                  {question}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <div
            className={`flex gap-2 p-4 ${isRTL ? 'flex-row-reverse' : ''}`}
            style={{
              backgroundColor: C.cardBg,
              borderTop: `1px solid ${C.border}`,
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSend()
              }}
              placeholder={pageConfig.placeholder}
              disabled={loading}
              dir={isRTL ? 'rtl' : 'ltr'}
              className="min-w-0 flex-1 rounded-full px-4 py-3 text-sm outline-none disabled:opacity-60"
              style={{
                backgroundColor: C.softWhite,
                color: C.textDark,
                border: `1px solid ${C.border}`,
              }}
            />

            <button
              onClick={() => handleSend()}
              disabled={loading}
              className="rounded-full px-5 py-3 text-xs font-semibold uppercase tracking-widest transition hover:opacity-90 disabled:opacity-50"
              style={{
                backgroundColor: C.deepGreen,
                color: C.textLight,
              }}
            >
              {c.actions?.send || 'Send'}
            </button>
          </div>
            </>
          )}

          {pendingDelete && (
            <ChatConfirmModal
              busy={deleting}
              message={
                pendingDelete.type === 'all'
                  ? c.history?.confirmDeleteAll || 'Delete all your conversations? This cannot be undone.'
                  : c.history?.confirmDeleteOne || 'Delete this conversation? This cannot be undone.'
              }
              confirmLabel={deleting ? (c.actions?.deleting || 'Deleting...') : (c.actions?.delete || 'Delete')}
              cancelLabel={c.actions?.cancel || 'Cancel'}
              onCancel={handleCancelDelete}
              onConfirm={handleConfirmDelete}
            />
          )}
        </div>
      )}
    </>
  )
}