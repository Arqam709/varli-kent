import { useLayoutEffect, useRef, useState } from 'react'
import { customFinish } from '../lib/interiorStudio.js'

// Keep incomplete HEX input local. A partial value must never enter the
// illustration, the CMS catalogue, or the visitor's request.
export default function CustomFinish({ label, heading, current, select }) {
  const [draft, setDraft] = useState(null)
  const description = heading + ' · ' + label
  const hex = current.color.toUpperCase()
  const update = value => {
    const item = customFinish(value)
    if (item) select(item)
  }
  // Native pickers can emit several changes per frame. Read only the last
  // value, flushing on blur before a reset, a swatch click or a quote.
  const picker = useRef(null)
  const frame = useRef(null)
  useLayoutEffect(() => {
    const input = picker.current
    if (input.value !== hex.toLowerCase()) input.value = hex
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current)
      frame.current = null
    }
  }, [hex])
  function schedule() {
    if (frame.current === null) frame.current = requestAnimationFrame(flush)
  }
  function flush() {
    if (frame.current === null) return
    cancelAnimationFrame(frame.current)
    frame.current = null
    update(picker.current.value)
  }
  return (
    <div className="vi-custom" data-active={current.custom ? 'yes' : 'no'}>
      <label className="vi-picker-wrap" title={label}>
        <span className="vi-picker" aria-hidden="true" style={{ backgroundColor: current.color }} />
        <input type="color" aria-label={description} ref={picker} defaultValue={current.color}
          onInput={schedule} onChange={schedule} onBlur={flush} />
        <span className="vi-picker-caption">{label}</span>
      </label>
      <span className="vi-picker-code">
        <input type="text" maxLength={7} spellCheck="false" autoComplete="off" dir="ltr"
          value={draft ?? hex} aria-label={heading + ' · HEX'} placeholder="#A2BC92"
          onFocus={event => event.target.select()}
          onBlur={() => setDraft(null)}
          onKeyDown={event => {
            if (event.key === 'Enter' || event.key === 'Escape') {
              event.preventDefault()
              event.currentTarget.blur()
            }
          }}
          aria-invalid={draft != null && !customFinish(draft)}
          onChange={event => {
            const value = event.target.value.trim()
            setDraft(value)
            update(value)
          }} />
      </span>
    </div>
  )
}
