import { mixColor, type Palette } from '#engine/pixel'
import { denVent } from '../level'

const BULB_SPOTS = [
  [164, 52],
  [200, 53],
  [248, 47],
  [284, 53],
  [320, 46],
]

export const BULBS = BULB_SPOTS.map(([dx = 0, y = 0]) => ({ x: denVent.x + dx, y }))

const AMBIENT = 0.34
const REACH = 112
export const BULB_COLORS = ['#ffd890', '#ff9aa8', '#ffe6b0', '#9af0d8', '#ffd890']
const NIGHT = '#0a0710'

export function lightAt(x: number, y: number): number {
  const near = BULBS.reduce(
    (sum, bulb) =>
      sum + Math.max(0, 1 - Math.hypot(x - bulb.x, (y - bulb.y) * 0.85) / REACH) ** 1.4,
    0,
  )

  return Math.min(0.92, AMBIENT + near * 0.95)
}

export function dim(palette: Palette, light: number): Palette {
  return Object.fromEntries(
    Object.entries(palette).map(([key, color]) => [key, mixColor(NIGHT, color, light)]),
  )
}
