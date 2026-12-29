import { PIT_FLOOR } from '../../bundleFight'
import { TILE } from '../../constants'
import { PIT } from '../../level'

export const LEFT = (PIT.left + 1) * TILE
export const RIGHT = PIT.right * TILE
export const TOP = 2 * TILE
export const FLOOR = PIT_FLOOR
export const PIT_LAMPS = [LEFT + 74, LEFT + 190, LEFT + 432]
export const PRESS = { left: LEFT + 204, width: 104, top: FLOOR - 94 }
export const SIZE_BOARD = { x: LEFT + 132, y: 62, width: 45, height: 23 }
export const PANEL = { x: LEFT + 326, y: 96, width: 22, height: 30 }
