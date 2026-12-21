// Optional handoff to an existing, owner-configured data layer. No queue,
// storage, tag or network request is created here. Only fixed names are sent.
const reported = new WeakSet()

function emitOnce(source, event) {
  try {
    const layer = globalThis.window?.dataLayer
    if (!Array.isArray(layer) || reported.has(source)) return
    reported.add(source)
    layer.push({ event })
  } catch {
    // A missing, locked or broken integration must never affect the visitor.
  }
}

export function contactAccepted(result) {
  if (result?.success === true) emitOnce(result, 'vk_contact_success')
}

// Link clicks indicate intent only. They do not confirm a call or message.
export function whatsappClicked(click) {
  if (click.defaultPrevented || click.detail > 1) return
  emitOnce(click.nativeEvent || click, 'vk_whatsapp_click')
}

export function contactLinkClicked(click) {
  if (click.defaultPrevented || click.detail > 1) return
  const link = click.target?.closest?.('a[href]')
  if (link?.protocol === 'tel:') {
    emitOnce(click.nativeEvent || click, 'vk_phone_click')
  } else if (link?.protocol === 'https:' && link.hostname === 'wa.me') {
    whatsappClicked(click)
  }
}
