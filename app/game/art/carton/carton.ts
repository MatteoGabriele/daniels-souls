import { noise } from '../../pixel'
import { BOARDS, edgeOf, HOLLOW, isWithin, speck, TAPE, type Part, type Spot, type Tone } from './faces'
import { labelSize, labelTone, nameTone, NPM, slipTone, type Label } from './label'

export type Wear = 'clean' | 'battered' | 'open'

export interface Carton {
  width: number
  height: number
  depth: number
  seed: number
  wear?: Wear
  label?: Label | 'slip' | 'name' | 'none'
}

const BATTERED_SHARE = 0.4

const boardOf = (seed: number, turn = 0) => BOARDS[(Math.floor(noise(seed) * BOARDS.length) + turn) % BOARDS.length] ?? []

function labelFor({ width, height, seed }: Carton): Label | 'slip' | 'none' {
  const room = labelSize(NPM)
  const pick = noise(seed + 2)
  if (width >= room.width + 2 && height >= room.height + 1 && pick < 0.45) return NPM
  return width >= 9 && height >= 6 && pick < 0.8 ? 'slip' : 'none'
}

export function cartonParts(carton: Carton): Part[] {
  const { width, height, depth, seed, wear = noise(seed + 5) < BATTERED_SHARE ? 'battered' : 'clean', label = labelFor(carton) } = carton
  const paint = wear === 'clean' ? cleanPaint(seed) : wear === 'open' ? openPaint(seed) : batteredPaint(seed)
  const labelPaint = (spot: Spot): Tone | null => {
    if (label === 'none') return null
    if (label === 'slip') return slipTone(spot)
    return label === 'name' ? nameTone(spot) : labelTone(spot, label, noise(seed + 3))
  }
  const labelled = (spot: Spot) => labelPaint(spot) ?? paint(spot)
  const body: Part = { at: [0, 0, depth / 2], size: [width, height, depth], paint: labelled }
  return wear === 'open' ? [body, ...flaps(carton)] : [body]
}

function cleanPaint(seed: number): Part['paint'] {
  const ramp = boardOf(seed)
  return (spot) => {
    const { side, v, width } = spot
    const seam = Math.floor(width / 2) - 1
    if (side === 'top' && isWithin(spot, seam, 0, 2, spot.height)) return { ramp: TAPE, shift: 0 }
    if (side === 'front' && isWithin(spot, seam, 0, 2, 3)) return { ramp: TAPE, shift: -0.3 }
    if (side === 'top' && Math.floor(v) === 3) return { ramp, shift: -0.7 }
    return { ramp, shift: edgeOf(spot) + (speck(spot, seed) > 0.96 ? -0.5 : 0) }
  }
}

function batteredPaint(seed: number): Part['paint'] {
  const board = boardPaint(seed)
  return (spot) => {
    const { side, u, v, width, height } = spot
    if (side !== 'front') return board(spot)
    if (Math.abs(u - v * 0.35 - width * 0.4) < 1.1) return { ramp: TAPE, shift: -0.6 }
    const isCrushed = u + (height - v) < 2.2 || width - u + v < 2
    return isCrushed ? { ramp: boardOf(seed, 2), shift: -1.6 } : board(spot)
  }
}

function openPaint(seed: number): Part['paint'] {
  const board = boardPaint(seed)
  return (spot) => (spot.side === 'top' && isWithin(spot, 1, 1, spot.width - 2, spot.height - 2) ? { ramp: HOLLOW, shift: 0 } : board(spot))
}

function boardPaint(seed: number): Part['paint'] {
  const ramp = boardOf(seed, 2)
  return (spot): Tone => {
    const { side, u, v, width, height } = spot
    const stain = side === 'front' && Math.hypot(u - width * 0.3, (v - height) * 1.2) < height * 0.45 ? -0.5 : 0
    const wornEdge = speck(spot, seed) > 0.2 ? edgeOf(spot) : 0
    return { ramp, shift: stain + wornEdge + (speck(spot, seed + 4) > 0.94 ? -0.6 : 0) }
  }
}

function flaps({ width, height, depth, seed }: Carton): Part[] {
  const paint = ({ v }: Spot): Tone => ({ ramp: boardOf(seed, 2), shift: v < 1 ? 1.2 : 0.4 })
  return [
    { at: [-width / 2 - 1.2, -height / 2 + 0.2, depth / 2], size: [3, 1, Math.max(1, depth - 1)], paint },
    { at: [0, -height / 2 - 1.2, depth], size: [width - 1, 3, 1], paint },
  ]
}
