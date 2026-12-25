import { ROWS, TILE } from '../constants'
import { SERVICE } from '../level'

const LEFT = (SERVICE.left + 1) * TILE
const FLOOR = (ROWS - 2) * TILE

export const ROOM = { left: LEFT, right: SERVICE.right * TILE, top: 2 * TILE, back: FLOOR - 10, floor: FLOOR, side: 8 }
export const CAGE = { left: LEFT + 94, right: LEFT + 162, top: 94, bottom: ROOM.back }
export const BENCH = { x: LEFT + 32, width: 48, top: 136, bottom: ROOM.back + 4 }
export const SHELF = { x: LEFT + 170, width: 46, top: 96, bottom: ROOM.back + 4 }
export const SHAFT = { left: LEFT + 256, side: 8, top: 46 }
export const LEAK_X = LEFT + 82
export const BENCH_LAMP = { x: BENCH.x + 14, y: BENCH.top - 13 }
export const WALL_LAMP = { x: LEFT + 326, y: 74 }
