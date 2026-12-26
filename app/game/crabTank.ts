import { setMusicSection } from './audio/music'
import { sounds } from './audio/sounds'
import { VIEW_WIDTH } from './constants'
import { createCrabBoss, type Enemy } from './entities'
import { BOSSES } from './hud'
import { crabHall, crabPerch, crabTank } from './level'
import { burst, type World } from './world'

export interface TapScene {
  phase: 'approach' | 'tap'
  time: number
}

export interface TankGlass {
  taps: number
  joltAt: number
  isEmpty: boolean
  scene: TapScene | null
}

const WATER = ['#9ae8f0', '#4ab8cc', '#e0ffff']

export const createTankGlass = (): TankGlass => ({ taps: 0, joltAt: -Infinity, isEmpty: false, scene: null })

export const crabOf = ({ enemies }: World): Enemy | undefined => enemies.find((enemy) => enemy.boss === 'crab')

export const isTankEmpty = ({ save, tankGlass }: World) => save.crabDefeated || tankGlass.isEmpty

export const isLeavingTank = (enemy: Enemy) => enemy.boss === 'crab' && enemy.state === 'drop' && (enemy.vy < 0 || enemy.animTime < 0.05)

export const isInCrabHall = ({ player }: World) => player.x >= crabHall.left && player.x <= crabHall.right

export function crabShot(world: World): number | null {
  const { player, tankGlass } = world
  if (tankGlass.scene && !world.save.speedrun) return (crabPerch.x + player.x - VIEW_WIDTH) / 2
  if (!crabOf(world) || !isInCrabHall(world)) return null
  return Math.max(crabHall.left, Math.min(crabHall.right - VIEW_WIDTH, player.x - VIEW_WIDTH / 2))
}

export function releaseCrab(world: World): void {
  const { hud, save } = world
  world.tankGlass.isEmpty = true
  for (const dx of [-24, 0, 24]) for (const color of WATER) burst(world, crabPerch.x + dx, crabTank.top, color, 8, 110, 420)
  world.shake = Math.max(world.shake, 4)
  sounds.waterBurst()
  world.enemies.push(createCrabBoss(crabPerch, save.cycle))
  hud.bossName = BOSSES.crab.name
  hud.bossBubble.text = BOSSES.crab.line
  hud.bossVisible = true
  sounds.bossArrives()
  setMusicSection('boss')
}
