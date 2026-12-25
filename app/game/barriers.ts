import { ROWS } from './constants'
import { arena, ROOF, TRAPDOOR_COL } from './level'
import type { World } from './world'

export function isBarrier(world: World, col: number, row: number): boolean {
  if (row >= ROWS - 2) return col === TRAPDOOR_COL
  if (col === ROOF.left || col === ROOF.right) return true
  return world.gatesClosed && (col === arena.left || col === arena.right)
}
