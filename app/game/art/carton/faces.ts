import { noise } from '#engine/math'

export type Side = 'front' | 'top' | 'side' | 'bottom' | 'left'

export interface Spot {
  side: Side
  u: number
  v: number
  width: number
  height: number
}

export interface Tone {
  ramp: string[]
  shift: number
}

export interface Part {
  at: [x: number, y: number, z: number]
  size: [width: number, height: number, depth: number]
  paint: (spot: Spot) => Tone
}

export const BOARDS = [
  ['#2a1a14', '#4a3020', '#6b4a2e', '#8c6540', '#ad8455', '#cda878', '#e4c99c'],
  ['#2e2018', '#523a28', '#775a3c', '#997850', '#b89868', '#d4b98c', '#e8d4ae'],
  ['#26170f', '#432a1a', '#5f3f26', '#7e5836', '#9c7449', '#bb9466', '#d6b68a'],
]

export const TAPE = ['#4a3824', '#7a6444', '#a08a62', '#c0aa80', '#d8c69e', '#ecdfbe']
export const PAPER = ['#4a4448', '#7a7270', '#a8a094', '#cfc8b6', '#e8e2d0', '#f6f2e4']
export const RED = ['#2a0a12', '#52121e', '#7c1c2a', '#a02832', '#bc363c', '#d8564e']
export const INK = ['#1a1416', '#2a2224', '#3c3234', '#50444a']
export const HOLLOW = ['#0c0608', '#160c0c', '#22140f', '#2e1c14']

export const isWithin = ({ u, v }: Spot, x: number, y: number, width: number, height: number) =>
  u >= x && u < x + width && v >= y && v < y + height

export const speck = ({ u, v }: Spot, seed: number) =>
  noise(Math.floor(u) * 3.1 + Math.floor(v) * 17.7 + seed * 5.3)

export function edgeOf({ side, u, v, width, height }: Spot): number {
  if (side === 'top') {
    return v < 1 ? 0.6 : 0
  }

  if (side !== 'front') {
    return 0
  }

  if (v < 1 || u < 1) {
    return 0.9
  }

  if (u >= width - 1 || v >= height - 1) {
    return -0.7
  }

  return 0
}
