import { denVent, type Point } from '../level'

export interface Glow extends Point {
  radius: number
  power: number
  tint: [number, number, number]
}

const WARM: Glow['tint'] = [60, 32, 8]

export const DEN_GLOWS: Glow[] = [170, 206, 282].map((dx) => ({ x: denVent.x + dx, y: 74, radius: 88, power: 0.42, tint: WARM }))
