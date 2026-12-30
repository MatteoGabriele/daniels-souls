import { TILE } from '../../constants'
import { liftSpot, SERVICE } from '../../level'

const X = liftSpot.x

export const FLOOR = liftSpot.y
export const CEILING = 2 * TILE
export const HOME = { left: X - 38, right: (SERVICE.right + 1) * TILE }
export const COUNTER = { left: X - 32, right: X + 31, top: FLOOR - 79, thick: 5 }

export const CUPBOARD = {
  left: X - 30,
  right: X + 30,
  top: COUNTER.top + COUNTER.thick,
  shelf: FLOOR - 57,
}

export const STOVE = { left: X + 31, right: X + 99 }

export const OVEN = {
  left: STOVE.left + 10,
  right: STOVE.right - 10,
  top: FLOOR - 53,
  bottom: FLOOR - 21,
}

export const LOAF = { x: X + 56, bottom: OVEN.bottom - 9 }
export const KETTLE = { x: STOVE.left + 19, y: COUNTER.top - 4 }
export const CLOCK = { x: X + 5, y: FLOOR - 113 }
export const SACK = { left: X + 70, width: 30, height: 45 }

export const COLORS = {
  sage: '#6f8f7c',
  wood: '#a06c40',
  enamel: '#a83c30',
  cream: '#d9cba6',
  brass: '#d0a04a',
  iron: '#2a2c34',
  steel: '#98a4b0',
  plaster: '#a08a6e',
}
