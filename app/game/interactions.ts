import { setBossBeat } from './audio/music'
import { sounds } from './audio/sounds'
import { TILE } from './constants'
import { createBoss } from './entities'
import { BOSS_NAME } from './hud'
import { startHorde } from './horde'
import { autoLightTerminal, isLit } from './terminal'
import { arena, BOSS_X, mainPlug, terminals, signNear } from './level'
import { isAwake } from './agent'
import { hasDoubleJump } from './state'
import { isNearClosedTrapdoor } from './trapdoor'
import { showToast, type World } from './world'

export type Place = 'terminal' | 'plug' | 'trapdoor' | null

const REMATCH_PAUSE = 1

export function nearbyTerminal(world: World): number {
  const player = world.player
  return terminals.findIndex((box) => Math.abs(player.x - box.x) < 20 && Math.abs(player.y - box.y) < 20)
}

export function nearbyPlace(world: World): Place {
  if (isLit(world.save, nearbyTerminal(world))) return 'terminal'
  if (world.save.hordeCleared && Math.abs(world.player.x - mainPlug.x) < 18) return 'plug'
  if (isNearClosedTrapdoor(world)) return 'trapdoor'
  return null
}

export function updateInteractions(world: World): void {
  autoLightTerminal(world)
  enterArena(world)
  world.hud.prompt = promptText(world) || tipText(world)
  world.hud.promptDetail = terminalDetail(world)
}

function enterArena(world: World): void {
  const x = world.player.x
  if (world.gatesClosed || x < (arena.left + 4) * TILE || x > arena.right * TILE) return
  if (!world.save.bossDefeated) summonBoss(world)
  else if (world.save.hasSword && !world.save.hordeCleared) {
    startHorde(world, REMATCH_PAUSE)
    sounds.shutter()
  }
}

function summonBoss(world: World): void {
  world.gatesClosed = true
  world.enemies.push(createBoss(BOSS_X))
  world.hud.bossName = BOSS_NAME
  world.hud.bossVisible = true
  world.timers.bossBubble = 3.3
  showToast(world, 'It holds the soul of open source.')
  sounds.shutter()
  sounds.bossArrives()
  setBossBeat(true)
}

function promptText(world: World): string {
  const place = nearbyPlace(world)
  if (place === 'terminal') return 'E · Rest and Reforge'
  if (place === 'plug') return 'E · Pull the plug'
  if (place === 'trapdoor') return 'E · Open the trapdoor'
  return ''
}

function terminalDetail(world: World): string {
  if (nearbyPlace(world) !== 'terminal') return ''
  const rest = 'Refill your hearts. Spend Souls on upgrades.'
  return nearbyTerminal(world) === world.save.checkpoint ? `${rest}\nIf you die, you rise here.` : rest
}

const TIP_SAFE_RANGE = 120

function tipText(world: World): string {
  const player = world.player
  const danger = world.enemies.some((enemy) => !enemy.dead && isAwake(enemy) && Math.abs(enemy.x - player.x) < TIP_SAFE_RANGE)
  if (danger) return ''
  const sign = signNear(player)
  if (!sign) return ''
  return (hasDoubleJump(world.save) && sign.doubleJumpText) || sign.text
}
