// Keep the editor's order, including untagged work in every style.
export function interiorGallery(images, style) {
  if (!Array.isArray(images)) return []
  return images.filter(item => item?.visible !== false && typeof item?.url === 'string'
    && item.url.trim() && (!style || !item.style || item.style === style))
}

// Two materials can share a colour. Match the actual option, or its stable
// catalogue id when the visitor changes language.
export function chosenFinish(items, previous, fallback = 0) {
  return items.find(item => item === previous || (item.id && item.id === previous?.id)) || items[fallback] || items[0]
}

// These are ordinary, editable lines in the existing contact message.
// Do not send extra fields, colours or tracking data to the contact API.
export function interiorMessage(copy, greeting, style, wall, floor) {
  const lines = [style, wall && copy.wallLabel + ' · ' + wall, floor && copy.floorLabel + ' · ' + floor]
  return [greeting, '', copy.selections, ...lines.filter(Boolean)].join('\n')
}
