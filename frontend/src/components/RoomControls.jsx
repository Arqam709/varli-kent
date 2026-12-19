import { memo } from 'react'
import CustomFinish from './CustomFinish'
import { roomFeatures } from '../lib/roomDesign.js'

const icons = {
  living: 'M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M4 18a2 2 0 0 1-2-2v-4a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v4a2 2 0 0 1-2 2H4Zm1 0v2m14-2v2',
  bedroom: 'M2 20v-7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v7M2 17h20M4 11V5h16v6M7 11V9h4v2m2 0V9h4v2',
  kitchen: 'M3 3h18v6H3zM9 3v6m6-6v6M2 14h20M3 14v7h18v-7M11 14v7m0-4h10M6 14v-2a1 1 0 0 1 2 0',
  bathroom: 'M2 12h20m-19 0 1 4a4 4 0 0 0 4 3h8a4 4 0 0 0 4-3l1-4M7 19l-1 2m11-2 1 2M4 12V5a2 2 0 0 1 3.5-1.3L9 5m-2 2 4-4',
}

export const RoomSelector = memo(function RoomSelector({ room, setRoom, copy, groupLabel }) {
  return (
    <div role="group" aria-label={groupLabel} className="vrs-rooms">
      {Object.keys(roomFeatures).map(id => (
        <button key={id} type="button" data-room={id} aria-pressed={room === id} onClick={() => setRoom(id)}>
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d={icons[id]} />
          </svg>
          {copy[id]}
        </button>
      ))}
    </div>
  )
})

export const FinishChoices = memo(function FinishChoices({ name, label, current, items, customLabel, select, renovation }) {
  return (
    <fieldset className="vrs-field" data-finish={!renovation ? name : undefined} data-vr-choice={renovation ? name : undefined}>
      <legend>{label}<bdi>{current.name || current.label}</bdi></legend>
      <div className="vrs-paints">
        <div className="vrs-swatches">
          {items.map((item, i) => (
            <button type="button" key={item.id || i} title={item.name || item.label} aria-label={item.name || item.label}
              aria-pressed={item === current} data-color={item.color} onClick={() => select(name, item)}>
              <span style={{ backgroundColor: item.color }} />
            </button>
          ))}
        </div>
        <CustomFinish label={customLabel} heading={label} current={current} select={item => select(name, item)} />
      </div>
    </fieldset>
  )
})

export const RoomPreview = memo(function RoomPreview({ Scene, colors }) {
  return Scene ? <Scene renovated={!!colors} {...colors} /> : (
    <svg viewBox="0 0 760 480" width="100%" aria-hidden="true">
      <path d="M0 0H760V480H0Z" fill="currentColor" opacity=".06" />
    </svg>
  )
})
