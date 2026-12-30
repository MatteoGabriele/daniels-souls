import { FLOOR_Y, TILE } from '../constants'
import { SERVICE } from '../level'

const LEFT = (SERVICE.left + 1) * TILE

export const ROOM = {
  left: LEFT,
  right: SERVICE.right * TILE,
  top: 2 * TILE,
  back: FLOOR_Y - 10,
  floor: FLOOR_Y,
  side: 8,
}

export const CAGE = { left: LEFT + 94, right: LEFT + 156, top: 94, bottom: ROOM.back }
