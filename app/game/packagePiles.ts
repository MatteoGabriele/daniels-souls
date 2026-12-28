import type { Wear } from './art/carton/carton'
import { ROWS, TILE } from './constants'

export interface PackageSpot {
  id: number
  x: number
  y: number
  size: number
}

interface Pile {
  firstId: number
  x: number
  drops: [offset: number, size: number][]
}

export const PACKAGE_SIZES: { width: number; height: number; wear: Wear }[] = [
  { width: 13, height: 9, wear: 'clean' },
  { width: 10, height: 8, wear: 'battered' },
  { width: 12, height: 9, wear: 'battered' },
  { width: 12, height: 7, wear: 'open' },
  { width: 9, height: 7, wear: 'clean' },
  { width: 11, height: 10, wear: 'clean' },
]

const FLOOR = (ROWS - 2) * TILE
const DROP_GAP = 15
const PILES: Pile[] = [
  { firstId: 20, x: 2724, drops: [[-7, 0], [6, 1], [-2, 3]] },
  { firstId: 30, x: 2880, drops: [[0, 2], [13, 4]] },
  { firstId: 40, x: 2946, drops: [[-7, 5], [6, 2], [1, 4]] },
  { firstId: 60, x: 9172, drops: [[-7, 2], [6, 1], [0, 4]] },
]

export const PACKAGE_SPOTS: PackageSpot[] = PILES.flatMap(({ firstId, x, drops }) =>
  drops.map(([offset, size], i) => ({ id: firstId + i, x: x + offset, y: FLOOR - 6 - i * DROP_GAP, size })))
