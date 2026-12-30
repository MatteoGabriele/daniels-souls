import { ROWS, TILE } from '../constants'
import { SERVICE } from '../level'

const LEFT = (SERVICE.left + 1) * TILE
const FLOOR = (ROWS - 2) * TILE

export const ROOM = {
  left: LEFT,
  right: SERVICE.right * TILE,
  top: 2 * TILE,
  back: FLOOR - 10,
  floor: FLOOR,
  side: 8,
}

export const CAGE = { left: LEFT + 94, right: LEFT + 156, top: 94, bottom: ROOM.back }
