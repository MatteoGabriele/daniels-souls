import { setBossBeat } from './audio/music'
import { sounds } from './audio/sounds'
import { TILE } from './constants'
import { createBoneKing } from './entities'
import { startHorde } from './horde'
import { autoLightJukebox, isLit } from './jukebox'
import { arena, exitDoor, jukeboxes, signs } from './level'
import { isAwake } from './skeleton'
import { showToast, type World } from './world'

export type Place = 'jukebox' | 'door' | null

const REMATCH_PAUSE = 1

export function nearbyJukebox(world: World): number {
  const player = world.player
  return jukeboxes.findIndex((box) => Math.abs(player.x - box.x) < 20 && Math.abs(player.y - box.y) < 20)
}

export function nearbyPlace(world: World): Place {
  if (isLit(world.save, nearbyJukebox(world))) return 'jukebox'
  if (world.save.hordeCleared && Math.abs(world.player.x - exitDoor.x) < 14) return 'door'
  return null
}

export function updateInteractions(world: World): void {
  autoLightJukebox(world)
  enterArena(world)
  world.hud.prompt = promptText(world) || tipText(world)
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
  world.enemies.push(createBoneKing(196 * TILE))
  world.hud.bossName = 'The Faithless Monarch'
  world.hud.bossVisible = true
  world.timers.bossBubble = 3.3
  showToast(world, 'It wears your stolen soul as a crown.')
  sounds.shutter()
  sounds.bossArrives()
  setBossBeat(true)
}

function promptText(world: World): string {
  const place = nearbyPlace(world)
  if (place === 'jukebox') return 'E · Rest and spend Souls'
  if (place === 'door') return 'E · Leave the club'
  return ''
}

const TIP_SAFE_RANGE = 120

function tipText(world: World): string {
  const player = world.player
  const danger = world.enemies.some((enemy) => !enemy.dead && isAwake(enemy) && Math.abs(enemy.x - player.x) < TIP_SAFE_RANGE)
  if (danger) return ''
  return signs.find((sign) => Math.abs(player.x - sign.x) < 18 && Math.abs(player.y - sign.y) < 32)?.text ?? ''
}
