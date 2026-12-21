import { ROWS } from './constants'
import { arena, vipCurtain } from './level'
import type { World } from './world'

export function isBarrier(world: World, col: number, row: number): boolean {
  if (row >= ROWS - 2) return false
  if (world.gatesClosed && (col === arena.left || col === arena.right)) return true
  if ((col === vipCurtain || col === vipCurtain - 1) && !world.save.floorLit) return true
  return world.walls.some((wall) => wall.col === col)
}
