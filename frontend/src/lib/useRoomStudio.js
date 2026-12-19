import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { chosenFinish } from './interiorStudio.js'
import { roomFeatures } from './roomDesign.js'

// The SVGs are a single small, cacheable import. No scene code on the home
// route, no further downloads on a room change, and no hidden rooms mounted.
function useDrawings() {
  const near = useRef(null)
  const [drawings, setDrawings] = useState(null)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    const load = () => import('../components/roomScenes.js')
      .then(module => { if (active) setDrawings(module.scenes) })
      .catch(() => { if (active) setDrawings(false) })
    let observer
    if (attempt || !window.IntersectionObserver) load()
    else {
      observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return
        observer.disconnect()
        load()
      }, { rootMargin: '320px 0px' })
      observer.observe(near.current)
    }
    return () => { active = false; observer?.disconnect() }
  }, [attempt])
  return { near, drawings, retry: () => { setDrawings(null); setAttempt(n => n + 1) } }
}

export default function useRoomStudio(initial, p, materials, wallFinishes, floorFinishes) {
  const [room, setRoom] = useState(initial)
  const [saved, setSaved] = useState({})
  const { near, drawings, retry } = useDrawings()
  const choice = saved[room]
  const select = useCallback((name, item) => {
    setSaved(all => {
      if (all[room]?.[name] === item) return all
      return { ...all, [room]: { ...all[room], [name]: item } }
    })
  }, [room])
  const upper = useMemo(() => materials[0]?.id
    ? [{ id: 'naturalOak', name: p.oakLabel, color: '#b27b48' }, ...materials]
    : materials, [materials, p.oakLabel])
  const fields = useMemo(() => {
    // The existing CMS palettes stay authoritative. Ceiling and fabrics
    // reuse the colour palette, cabinets use the material palette.
    const options = {
      wall: [wallFinishes, 1, p.wallLabel],
      floor: [floorFinishes, room === 'bathroom' ? 3 : room === 'bedroom' ? 1 : 0, p.floorLabel],
      ceiling: [wallFinishes, 0],
      upper: [upper, 0, p.upperLabel],
      material: [materials, 0, p.materialLabel],
      sofa: [wallFinishes, 0], rug: [wallFinishes, 3],
      headboard: [wallFinishes, 3], bedding: [wallFinishes, 0],
      vanity: [materials, 2], tiles: [wallFinishes, 2],
    }
    return ['wall', 'floor', 'ceiling', ...roomFeatures[room]].map(name => {
      const [items, fallback, label = p.rooms[name]] = options[name]
      const previous = choice?.[name]
      // CustomFinish already validates and normalises hex values. Keep their
      // object identity so changing one field doesn't repaint the others.
      const current = previous?.custom ? previous
        : chosenFinish(items, previous, items[0].id || name === 'wall' ? fallback : 0)
      return { name, label, items, current }
    })
  }, [room, choice, p, materials, wallFinishes, floorFinishes, upper])
  const colors = useMemo(() => Object.fromEntries(fields.map(({ name, current }) =>
    [name, current.id === 'naturalOak' ? 'url(#vr-oak-new)' : current.color],
  )), [fields])

  return {
    room, setRoom, select, fields, colors, Scene: drawings?.[room],
    near, retry: drawings === false ? retry : null,
    light: choice?.light ?? 0,
    reset: () => setSaved(all => ({ ...all, [room]: undefined })),
  }
}
