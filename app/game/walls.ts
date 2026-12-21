import { sounds } from './audio/sounds'
import { ROWS, TILE } from './constants'
import type { Wall } from './entities'
import { overlaps, type Box } from './physics'
import { burst, say, type World } from './world'

const BRICK_COLORS = ['#6a4440', '#4a2e2c', '#8a6058']

const wallBox = (wall: Wall): Box => ({ left: wall.col * TILE, top: 0, right: (wall.col + 1) * TILE, bottom: (ROWS - 2) * TILE })

export function strikeWalls(world: World, hitbox: Box, damage: number): boolean {
  const wall = world.walls.find((candidate) => overlaps(hitbox, wallBox(candidate)))
  if (!wall) return false
  wall.health -= damage
  wall.hitAt = world.clock
  world.shake = Math.max(world.shake, 2)
  const face = world.player.x < wall.col * TILE ? wall.col * TILE : (wall.col + 1) * TILE
  burst(world, face, hitbox.top + 6, BRICK_COLORS[0] ?? '#fff', 4, 50, 300)
  if (wall.health > 0) sounds.wallCrack()
  else breakWall(world, wall)
  return true
}

function breakWall(world: World, wall: Wall): void {
  world.walls = world.walls.filter((other) => other !== wall)
  world.save.brokenWalls.push(wall.col)
  world.shake = 7
  world.freeze = 0.08
  sounds.wallCrumble()
  say(world, 'Freedom!', 1.2)
  const floor = (ROWS - 2) * TILE
  for (let i = 0; i < 40; i++) {
    world.particles.push({
      x: wall.col * TILE + Math.random() * TILE, y: floor - Math.random() * 70,
      vx: (Math.random() - 0.5) * 110, vy: -40 - Math.random() * 90, life: 1.8 + Math.random(),
      color: BRICK_COLORS[i % BRICK_COLORS.length] ?? '#fff', gravity: 420, floor, size: Math.random() < 0.5 ? 2 : 3,
    })
  }
}
