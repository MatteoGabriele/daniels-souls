import { updateAgent } from './agent'
import type { Enemy } from './entities'
import { updateBoss } from './boss'
import { updateBundleBoss } from './bundleBoss'
import { updateCrabBoss } from './crabBoss'
import { updatePush } from './forcePush'
import { isScraper } from './agentModels'
import { updateScraper } from './scraper'
import type { World } from './world'

export function updateEnemies(world: World, dt: number): void {
  for (const enemy of world.enemies) {
    updateEnemy(world, enemy, dt)
  }

  world.enemies = world.enemies.filter((enemy) => !enemy.dead)
}

export function updateEnemy(world: World, enemy: Enemy, dt: number): void {
  enemy.flash = Math.max(0, enemy.flash - dt)
  enemy.timer -= dt
  enemy.cooldown -= dt
  enemy.stompGuard = Math.max(0, enemy.stompGuard - dt)
  enemy.hopCooldown -= dt
  enemy.blind = Math.max(0, enemy.blind - dt)
  enemy.animTime += dt

  if (enemy.push) {
    updatePush(world, enemy, enemy.push, dt)
  } else if (enemy.boss === 'crab') {
    updateCrabBoss(world, enemy, dt)
  } else if (enemy.boss === 'bundle') {
    updateBundleBoss(world, enemy, dt)
  } else if (enemy.kind === 'boss') {
    updateBoss(world, enemy, dt)
  } else if (isScraper(enemy.model)) {
    updateScraper(world, enemy, dt)
  } else {
    updateAgent(world, enemy, dt)
  }
}

export function setState(
  enemy: Enemy,
  state: Enemy['state'],
  time: number,
  sound?: () => void,
): void {
  enemy.state = state
  enemy.timer = time
  sound?.()
}
