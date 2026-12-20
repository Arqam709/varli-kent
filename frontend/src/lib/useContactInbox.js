import { useEffect, useMemo, useState } from 'react'

const labels = {
  tr: ['Müşteri mesajları yüklenemedi.', 'Tekrar dene'],
  en: ['Could not load customer messages.', 'Try again'],
  de: ['Kundennachrichten konnten nicht geladen werden.', 'Erneut versuchen'],
  ar: ['تعذّر تحميل رسائل العملاء.', 'إعادة المحاولة'],
  ru: ['Не удалось загрузить сообщения клиентов.', 'Повторить'],
  es: ['No se pudieron cargar los mensajes de los clientes.', 'Reintentar'],
  zh: ['无法加载客户消息。', '重试'],
  ja: ['お客様からのメッセージを読み込めませんでした。', '再試行'],
  ur: ['صارفین کے پیغامات لوڈ نہیں ہو سکے۔', 'دوبارہ کوشش کریں'],
}

export const inboxLabels = language => labels[language] || labels.en

// An offline API or an HTML proxy response must never look like zero leads.
// Older versions returned the list without a success flag or count.
export function readSubmissions(data) {
  const rows = data?.submissions
  if (data?.success === false || !Array.isArray(rows)
    || (data.count != null && data.count !== rows.length)
    || rows.some(row => !row || typeof row._id !== 'string' || !row._id
      || !['New', 'Replied', 'Archived'].includes(row.status)
      || ['name', 'email', 'phone', 'message', 'interestType'].some(key =>
        row[key] != null && typeof row[key] !== 'string'))) {
    throw new Error('Invalid contact response')
  }
  return rows
}

export default function useContactInbox(api, viewer) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState(null)
  const request = useMemo(() => ({ viewer, attempt }), [viewer, attempt])

  useEffect(() => {
    if (!request.viewer) return
    const controller = new AbortController()
    const { signal } = controller
    api.get('/contact', { signal, timeout: 20000 })
      .then(({ data }) => {
        if (!signal.aborted) setResult({ request, messages: readSubmissions(data) })
      })
      .catch(() => {
        if (!signal.aborted) setResult({ request, failed: true })
      })
    return () => controller.abort()
  }, [api, request])

  const current = result?.request === request ? result : null
  const messages = current?.messages
  return {
    messages: messages ?? [],
    newCount: messages?.filter(row => row.status === 'New').length,
    loading: Boolean(viewer && !current),
    failed: Boolean(current?.failed),
    retry: () => setAttempt(n => n + 1),
    setMessages: update => setResult(prev => prev?.request === request && prev.messages
      ? { request, messages: update(prev.messages) } : prev),
  }
}
