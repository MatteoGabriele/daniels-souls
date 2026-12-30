import { seededRandom } from '#engine/math'
import { VIEW_WIDTH } from '../constants'
import type { LightState } from './officeLights'
import { ceilingY, OFFICE_LEFT, OFFICE_RIGHT } from './officeRoom'
import { viewport } from '../viewport'

export interface BackDesk {
  x: number
  phase: number
  dead: boolean
  period: number
}

export interface BackLamp {
  x: number
  state: LightState
  seed: number
}

export interface Walker {
  start: number
  speed: number
}

export interface RowLayout {
  index: number
  floor: number
  scale: number
  factor: number
  left: number
  right: number
  ceiling: number
  reach: number
  light: number
  haze: number
  desks: BackDesk[]
  lamps: BackLamp[]
  walkers: Walker[]
}

const SPECS = [
  { floor: 150, scale: 0.78, factor: 0.88 },
  { floor: 138, scale: 0.62, factor: 0.74 },
  { floor: 127, scale: 0.5, factor: 0.61 },
  { floor: 118, scale: 0.4, factor: 0.5 },
]

const CENTER = (OFFICE_LEFT + OFFICE_RIGHT) / 2
const NEAR_LIGHT = 0.5
const LIGHT_FALLOFF = 0.62
const SWING = (OFFICE_RIGHT - OFFICE_LEFT) / 2 + VIEW_WIDTH

export const WALL_FACTOR = 0.35
export const marginFor = (factor: number) => Math.ceil(SWING * (1 - factor)) + 24

export const parallaxShift = (factor: number, viewX: number) =>
  Math.round((viewX + viewport.width / 2 - CENTER) * (1 - factor))

function lampState(roll: number): LightState {
  if (roll < 0.18) {
    return 'steady'
  }

  if (roll < 0.23) {
    return 'flicker'
  }

  if (roll < 0.3) {
    return 'dying'
  }

  return 'broken'
}

function layoutRow(spec: (typeof SPECS)[number], index: number): RowLayout {
  const random = seededRandom(101 + index * 31)
  const margin = marginFor(spec.factor)
  const left = OFFICE_LEFT - margin
  const right = OFFICE_RIGHT + margin
  const step = Math.round(30 * spec.scale)
  const desks: BackDesk[] = []

  for (let x = left + ((index * 7) % step); x + step < right; x += step) {
    if (random() < 0.05) {
      continue
    }

    desks.push({
      x,
      phase: Math.floor(random() * 97),
      dead: random() < 0.2,
      period: 16 + random() * 20,
    })
  }

  const pitch = Math.round(84 * spec.scale)
  const lamps: BackLamp[] = []

  const firstLamp = left + Math.floor(random() * pitch)

  for (let x = firstLamp; x < right; x += pitch) {
    const state = lampState(random())
    const seed = Math.floor(random() * 1000)

    lamps.push({ x, state, seed })
  }

  const walkerCount = 2 + Math.floor(random() * 2)

  const walkers: Walker[] = Array.from({ length: walkerCount }, () => {
    const start = random() * (right - left)
    const speed = (8 + random() * 10) * spec.scale
    const direction = random() < 0.5 ? -1 : 1

    return { start, speed: speed * direction }
  })

  const ceiling = ceilingY((index + 1) / (SPECS.length + 1))

  return {
    ...spec,
    index,
    left,
    right,
    ceiling,
    reach: Math.round(26 * spec.scale),
    light: NEAR_LIGHT * LIGHT_FALLOFF ** index,
    haze: index / (SPECS.length - 1),
    desks,
    lamps,
    walkers,
  }
}

export const BACK_ROWS: RowLayout[] = SPECS.map(layoutRow)
