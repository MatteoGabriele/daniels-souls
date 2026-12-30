import { setMusicSection } from './audio/music'
import { sounds } from './audio/sounds'
import type { CrabEnd } from './crabEnd'
import { createCrabBoss, type Enemy } from './entities'
import { BOSSES } from './hud'
import { crabHall, crabPerch } from './level'
import { burst, type World } from './world'
import { viewport } from './viewport'

export interface TapScene {
  phase: 'approach' | 'tap'
  time: number
}

export interface TankGlass {
  taps: number
  joltAt: number
  brokenAt: number | null
  scene: TapScene | null
  end: CrabEnd | null
}

const WATER = ['#9ae8f0', '#4ab8cc', '#e0ffff']
const GLASS = '#f4ffff'
const SPLASH_Y = crabPerch.y - 30

export const createTankGlass = (): TankGlass => ({
  taps: 0,
  joltAt: -Infinity,
  brokenAt: null,
  scene: null,
  end: null,
})

export const crabOf = ({ enemies }: World): Enemy | undefined =>
  enemies.find((enemy) => enemy.boss === 'crab')

export const isTankEmpty = ({ save, tankGlass }: World) =>
  save.crabDefeated || tankGlass.brokenAt !== null

export const isLeavingTank = (enemy: Enemy) =>
  enemy.boss === 'crab' && enemy.state === 'drop' && (enemy.vy < 0 || enemy.animTime < 0.05)

export const isInCrabHall = ({ player }: World) =>
  player.x >= crabHall.left && player.x <= crabHall.right

export function crabShot(world: World): number | null {
  const { player, tankGlass } = world

  if (tankGlass.scene && !world.save.speedrun) {
    return (crabPerch.x + player.x - viewport.width) / 2
  }

  return null
}

export function releaseCrab(world: World): void {
  const { hud, save } = world

  world.tankGlass.brokenAt = world.clock

  const burstOffsets = [-54, -18, 18, 54]

  for (const dx of burstOffsets) {
    for (const color of WATER) {
      burst(world, crabPerch.x + dx, SPLASH_Y, color, 7, 120, 420)
    }

    burst(world, crabPerch.x + dx, SPLASH_Y - 16, GLASS, 6, 150, 520)
  }

  world.shake = Math.max(world.shake, 4)
  sounds.tankBreak()
  world.enemies.push(createCrabBoss(crabPerch, save.cycle))
  hud.bossName = BOSSES.crab.name
  hud.bossVisible = true
  sounds.bossArrives()
  setMusicSection('boss')
}
