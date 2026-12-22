import { sounds } from './audio/sounds'
import { cameraRange } from './camera'
import { TILE, VIEW_WIDTH, WORLD_HEIGHT } from './constants'
import { shaftDrop, trapdoor } from './level'
import { showToast, type World } from './world'

export const DESCENT_FADE = 0.8
const DUST = ['#6a6e7a', '#8a8e9a', '#3a3e48']

export const isNearClosedTrapdoor = (world: World) =>
  !world.save.trapdoorOpen && Math.abs(world.player.x - trapdoor.x) < 22 && Math.abs(world.player.y - trapdoor.y) < 20

export function openTrapdoor(world: World): void {
  world.save.trapdoorOpen = true
  world.shake = 2
  sounds.hatch()
  showToast(world, 'The cable runs down into the dark.')
  for (let i = 0; i < 16; i++) {
    world.particles.push({
      x: trapdoor.x + (Math.random() - 0.5) * 16, y: trapdoor.y - 1, vx: (Math.random() - 0.5) * 70, vy: -20 - Math.random() * 50,
      life: 0.4 + Math.random() * 0.4, color: DUST[i % DUST.length] ?? '#8a8e9a', gravity: 160, floor: trapdoor.y, size: 1,
    })
  }
}

export function updateDescent(world: World, dt: number): void {
  world.fade = Math.max(0, world.fade - dt)
  const player = world.player
  if (!world.save.trapdoorOpen || player.y < WORLD_HEIGHT || Math.abs(player.x - trapdoor.x) > TILE) return
  player.x = shaftDrop.x
  player.y = shaftDrop.y
  player.vx = 0
  player.vy = Math.min(player.vy, 120)
  const [min, max] = cameraRange(player.x)
  world.cameraX = Math.max(min, Math.min(max, player.x - VIEW_WIDTH * 0.4))
  world.fade = DESCENT_FADE
}
