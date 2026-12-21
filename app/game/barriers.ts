import { ROWS } from './constants'
import { arena } from './level'
import type { World } from './world'

export function isBarrier(world: World, col: number, row: number): boolean {
  if (row >= ROWS - 2) return false
  return world.gatesClosed && (col === arena.left || col === arena.right)
}
