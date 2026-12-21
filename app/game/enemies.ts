import { updateSkeleton } from './skeleton'
import type { Enemy } from './entities'
import { updateSax } from './saxBoss'
import type { World } from './world'

export function updateEnemies(world: World, dt: number): void {
  for (const enemy of world.enemies) {
    enemy.flash = Math.max(0, enemy.flash - dt)
    enemy.timer -= dt
    enemy.cooldown -= dt
    enemy.animTime += dt
    if (enemy.kind === 'sax') updateSax(world, enemy, dt)
    else updateSkeleton(world, enemy, dt)
  }
  world.enemies = world.enemies.filter((enemy) => !enemy.dead)
}

export function setState(enemy: Enemy, state: Enemy['state'], time: number, sound?: () => void): void {
  enemy.state = state
  enemy.timer = time
  sound?.()
}
