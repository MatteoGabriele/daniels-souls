import { setBossBeat } from './audio/music'
import { sounds } from './audio/sounds'
import { TILE } from './constants'
import { createSaxBoss } from './entities'
import { letIntoVip } from './danceFloor'
import { startHorde } from './horde'
import { arena, bouncer, exitDoor, jukeboxes, signs } from './level'
import { showToast, type World } from './world'

export type Place = 'jukebox' | 'door' | null

const BOUNCER_DISTANCE = 48
const REMATCH_PAUSE = 1

export function nearbyJukebox(world: World): number {
  const player = world.player
  return jukeboxes.findIndex((box) => Math.abs(player.x - box.x) < 20 && Math.abs(player.y - box.y) < 20)
}

export function nearbyPlace(world: World): Place {
  if (nearbyJukebox(world) >= 0) return 'jukebox'
  if (world.save.hordeCleared && Math.abs(world.player.x - exitDoor.x) < 14) return 'door'
  return null
}

export function updateInteractions(world: World): void {
  lightJukeboxes(world)
  meetBouncer(world)
  enterArena(world)
  world.hud.prompt = promptText(world)
}

function lightJukeboxes(world: World): void {
  const player = world.player
  jukeboxes.forEach((box, i) => {
    if (i <= world.save.checkpoint || Math.abs(player.x - box.x) > 24 || Math.abs(player.y - box.y) > 24) return
    world.save.checkpoint = i
    sounds.jukebox()
    showToast(world, 'Jukebox lit. You will wake up here.')
  })
}

function meetBouncer(world: World): void {
  if (!world.save.floorLit && Math.abs(world.player.x - bouncer.x) < BOUNCER_DISTANCE) letIntoVip(world)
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
  world.enemies.push(createSaxBoss(180 * TILE))
  world.hud.bossName = 'The Careless Whisperer'
  world.hud.bossVisible = true
  world.timers.bossBubble = 3.3
  sounds.shutter()
  sounds.bossArrives()
  setBossBeat(true)
}

function promptText(world: World): string {
  const place = nearbyPlace(world)
  if (place === 'jukebox') return 'E · Rest at the jukebox'
  if (place === 'door') return 'E · Leave the club'
  const player = world.player
  return signs.find((sign) => Math.abs(player.x - sign.x) < 18 && Math.abs(player.y - sign.y) < 32)?.text ?? ''
}
