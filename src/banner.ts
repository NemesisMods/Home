import { ROSTER, type Fighter } from './roster'

const PITCH = 53.75 / 254 // slot width, in banner heights (also the slant)
const SLOT_OFFSET = 0.5088
const FADE_MS = 1300
const GAP_MS: [number, number] = [700, 1500]
const MAX_WAIT_MS = 1500

interface Slot {
  el: HTMLElement
  faces: HTMLElement[]
  cur: number
  fighter: Fighter | null
  leaving: Fighter | null
  busy: boolean
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')
const rand = (min: number, max: number) => min + Math.random() * (max - min)
const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)]

export function startBanner(banner: HTMLElement) {
  const pinned = new URLSearchParams(location.search).get('pin')
  const pin = pinned ? ROSTER.find((f) => slug(f.name).startsWith(slug(pinned))) : undefined
  const slots: Slot[] = []
  let lastSwapped = -1

  const visibleCount = () =>
    banner.clientHeight ? Math.ceil(banner.clientWidth / (banner.clientHeight * PITCH) + SLOT_OFFSET - 0.02) : 0

  function inUse(count: number) {
    const used = new Set<Fighter>()
    for (const s of slots.slice(0, count)) {
      if (s.fighter) used.add(s.fighter)
      if (s.leaving) used.add(s.leaving)
    }
    return used
  }

  function choose(count: number) {
    if (pin) return pin
    const used = inUse(count)
    const free = ROSTER.filter((f) => !used.has(f))
    return pick(free.length ? free : ROSTER)
  }

  function paint(face: HTMLElement, fighter: Fighter) {
    const img = face.querySelector('img')!
    face.style.setProperty('--hx', String(fighter.head[0]))
    face.style.setProperty('--hy', String(fighter.head[1]))
    face.style.setProperty('--zoom', String(fighter.zoom))
    img.src = fighter.src
    return img.decode().catch(() => undefined)
  }

  async function setFace(slot: Slot, fighter: Fighter, instant: boolean) {
    const prev = slot.faces[slot.cur]
    const next = slot.faces[slot.cur ^ 1]
    slot.cur ^= 1
    slot.fighter = fighter
    await paint(next, fighter)
    next.style.zIndex = '2'
    prev.style.zIndex = '1'
    if (instant) next.style.transition = 'none'
    next.classList.add('on')
    if (instant) {
      void next.offsetWidth
      next.style.transition = ''
    }
    return prev
  }

  function ensureSlots(count: number) {
    const loading: Promise<unknown>[] = []
    while (slots.length < count) {
      const el = document.createElement('div')
      el.className = 'slot'
      el.style.setProperty('--i', String(slots.length))
      const slot: Slot = { el, faces: [], cur: 1, fighter: null, leaving: null, busy: false }
      for (let n = 0; n < 2; n++) {
        const face = document.createElement('div')
        face.className = 'face'
        const img = document.createElement('img')
        img.alt = ''
        img.decoding = 'async'
        face.append(img)
        el.append(face)
        slot.faces.push(face)
      }
      loading.push(setFace(slot, choose(slots.length), true))
      banner.append(el)
      slots.push(slot)
    }
    return Promise.all(loading)
  }

  async function swap() {
    const count = visibleCount()
    ensureSlots(count)
    const candidates = slots.slice(0, count).filter((s, i) => !s.busy && i !== lastSwapped)
    if (candidates.length && !document.hidden) {
      const slot = pick(candidates)
      slot.busy = true
      slot.leaving = slot.fighter
      lastSwapped = slots.indexOf(slot)
      const prev = await setFace(slot, choose(count), false)
      setTimeout(() => {
        prev.classList.remove('on')
        slot.leaving = null
        slot.busy = false
      }, FADE_MS + 100)
    }
    setTimeout(swap, rand(...GAP_MS))
  }

  const timeout = new Promise((done) => setTimeout(done, MAX_WAIT_MS))
  void Promise.race([ensureSlots(visibleCount()), timeout]).then(() => banner.classList.add('ready'))
  new ResizeObserver(() => ensureSlots(visibleCount())).observe(banner)

  if (pin || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  addEventListener('load', () => { for (const f of ROSTER) new Image().src = f.src }, { once: true }) // preload
  setTimeout(swap, rand(...GAP_MS))
}