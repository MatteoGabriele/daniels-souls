import { setMusicSection } from './audio/music'
import { sounds } from './audio/sounds'
import { TILE } from './constants'
import { createBoss } from './entities'
import { BOSS_NAME } from './hud'
import { startHorde } from './horde'
import { autoLightTerminal, isLit } from './terminal'
import { arena, BOSS_X, catSpot, hatchLadder, mainPlug, shaftLadder, signNear, socket, terminals, trapdoor, type Point } from './level'
import { isAwake } from './agent'
import { isNearClosedTrapdoor } from './trapdoor'
import { isNearOpenHatch, isNearShaftLadder } from './climb'
import { nearbyDoorway } from './doorways'
import { isNearSleepingCat } from './cat'
import type { World } from './world'

export type Place = 'terminal' | 'plug' | 'trapdoor' | 'hatch' | 'ladder' | 'cat' | 'door' | null

const REMATCH_PAUSE = 1

export function nearbyTerminal(world: World): number {
  const player = world.player
  return terminals.findIndex((box) => Math.abs(player.x - box.x) < 20 && Math.abs(player.y - box.y) < 20)
}

export function nearbyPlace(world: World): Place {
  if (isLit(world.save, nearbyTerminal(world))) return 'terminal'
  if (world.save.hordeCleared && Math.abs(world.player.x - mainPlug.x) < 18) return 'plug'
  if (isNearClosedTrapdoor(world)) return 'trapdoor'
  if (isNearOpenHatch(world)) return 'hatch'
  if (isNearShaftLadder(world)) return 'ladder'
  if (isNearSleepingCat(world)) return 'cat'
  if (nearbyDoorway(world)) return 'door'
  return null
}

export function updateInteractions(world: World): void {
  autoLightTerminal(world)
  enterArena(world)
  world.hud.prompt = tipText(world)
}

const ABOVE_HEAD = 28
const DOOR_LABEL = 38

export function actionAnchor(world: World): Point | null {
  if (world.unplug !== null || world.climb !== null || world.crossing !== null) return null
  const place = nearbyPlace(world)
  if (place === 'terminal') return above(terminals[nearbyTerminal(world)], ABOVE_HEAD)
  if (place === 'plug') return above(socket, 8)
  if (place === 'trapdoor') return above(trapdoor, ABOVE_HEAD)
  if (place === 'hatch') return above(hatchLadder, ABOVE_HEAD)
  if (place === 'ladder') return above(shaftLadder, ABOVE_HEAD)
  if (place === 'cat') return above(catSpot, 12)
  if (place === 'door') return above(nearbyDoorway(world), DOOR_LABEL)
  return null
}

function above(point: Point | undefined, height: number): Point | null {
  return point ? { x: point.x, y: point.y - height } : null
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
  world.enemies.push(createBoss(BOSS_X, world.save.cycle))
  world.hud.bossName = BOSS_NAME
  world.hud.bossVisible = true
  world.timers.bossBubble = 4.3
  sounds.shutter()
  sounds.bossArrives()
  setMusicSection('boss')
}

const TIP_SAFE_RANGE = 120

function tipText(world: World): string {
  if (world.tips.signs) return ''
  const player = world.player
  const danger = world.enemies.some((enemy) => !enemy.dead && isAwake(enemy) && Math.abs(enemy.x - player.x) < TIP_SAFE_RANGE)
  if (danger) return ''
  const sign = signNear(player)
  if (!sign) return ''
  return sign.text
}
