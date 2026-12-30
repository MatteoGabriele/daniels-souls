import { setMusicSection } from './audio/music'
import { sounds } from './audio/sounds'
import { TILE } from './constants'
import { createBoss } from './entities'
import { BOSSES } from './hud'
import { startHorde } from './horde'
import { autoLightTerminal, isLit } from './terminal'
import {
  arena,
  BOSS_X,
  cordSpot,
  mainPlug,
  pineappleSpot,
  rackHatch,
  socket,
  terminals,
  trapdoor,
  ventValve,
  wallPad,
  type Point,
} from './level'
import { isAwake } from './agent'
import { readableTip } from './groundMessages'
import { isNearClosedTrapdoor } from './trapdoor'
import { nearbyLadder } from './climb'
import { isNearCord } from './cordPull'
import { isNearPineapple } from './party'
import { isNearRackHatch } from './passages'
import { nearbyDoorway } from './doorways'
import { isNearPlush } from './crabPlush'
import { isNearJames, jamesTalkSpot } from './james'
import { isNearPad } from './wallPad'
import { isNearValve } from './valveWheel'
import { hookBoxAt, isNearHookBox } from './hookBox'
import { isStaged } from './staged'
import type { World } from './world'

export type Place =
  | 'terminal'
  | 'plug'
  | 'trapdoor'
  | 'ladder'
  | 'cord'
  | 'valve'
  | 'hook'
  | 'pineapple'
  | 'rack'
  | 'door'
  | 'pad'
  | 'plush'
  | 'james'
  | null

export type Deed = 'rest' | 'open' | 'climb' | 'look' | 'talk' | 'plug' | 'wheel'

const DEEDS: Record<NonNullable<Place>, Deed> = {
  terminal: 'rest',
  plug: 'plug',
  trapdoor: 'open',
  ladder: 'climb',
  cord: 'climb',
  valve: 'wheel',
  hook: 'open',
  pineapple: 'talk',
  rack: 'open',
  door: 'open',
  pad: 'look',
  plush: 'look',
  james: 'talk',
}

const REMATCH_PAUSE = 1

export function nearbyTerminal(world: World): number {
  const player = world.player

  const terminalIndex = terminals.findIndex((box) => {
    const isBeside = Math.abs(player.x - box.x) < 20
    const isLevel = Math.abs(player.y - box.y) < 20

    return isBeside && isLevel
  })

  return terminalIndex
}

export function nearbyPlace(world: World): Place {
  if (isLit(world.save, nearbyTerminal(world))) {
    return 'terminal'
  }

  if (world.save.hordeCleared && Math.abs(world.player.x - mainPlug.x) < 18) {
    return 'plug'
  }

  if (isNearClosedTrapdoor(world)) {
    return 'trapdoor'
  }

  if (nearbyLadder(world)) {
    return 'ladder'
  }

  if (isNearCord(world)) {
    return 'cord'
  }

  if (isNearValve(world)) {
    return 'valve'
  }

  if (isNearHookBox(world)) {
    return 'hook'
  }

  if (isNearPineapple(world)) {
    return 'pineapple'
  }

  if (isNearRackHatch(world)) {
    return 'rack'
  }

  if (nearbyDoorway(world)) {
    return 'door'
  }

  if (isNearPad(world)) {
    return 'pad'
  }

  if (isNearPlush(world)) {
    return 'plush'
  }

  if (isNearJames(world)) {
    return 'james'
  }

  return null
}

export function nearbyDeed(world: World): Deed | null {
  const place = nearbyPlace(world)

  return place && DEEDS[place]
}

export function updateInteractions(world: World): void {
  autoLightTerminal(world)
  enterArena(world)
  world.hud.prompt = tipText(world)
}

const ABOVE_HEAD = 28
const ABOVE_LEAVES = 38
const DOOR_LABEL = 38
const ABOVE_STATION = 54
const PAD_MIDDLE = 1.5

export function actionAnchor(world: World): Point | null {
  if (world.unplug !== null || world.climb !== null || world.crossing !== null || isStaged(world)) {
    return null
  }

  const place = nearbyPlace(world)

  if (place === 'terminal') {
    return above(terminals[nearbyTerminal(world)], ABOVE_STATION)
  }

  if (place === 'plug') {
    return above(socket, 8)
  }

  if (place === 'trapdoor') {
    return above(trapdoor, ABOVE_HEAD)
  }

  if (place === 'ladder') {
    return above(nearbyLadder(world)?.foot, ABOVE_HEAD)
  }

  if (place === 'cord') {
    return above({ x: cordSpot.x + 4, y: cordSpot.floor }, ABOVE_HEAD)
  }

  if (place === 'valve') {
    return above(ventValve, 46)
  }

  if (place === 'hook') {
    return above(hookBoxAt(world) ?? undefined, ABOVE_HEAD)
  }

  if (place === 'pineapple') {
    return above(pineappleSpot, ABOVE_LEAVES)
  }

  if (place === 'rack') {
    return above(rackHatch, ABOVE_HEAD)
  }

  if (place === 'door') {
    return above(nearbyDoorway(world), DOOR_LABEL)
  }

  if (place === 'pad') {
    return above({ x: wallPad.x + PAD_MIDDLE, y: wallPad.floor }, ABOVE_HEAD)
  }

  if (place === 'plush') {
    return above(world.plush, ABOVE_HEAD)
  }

  if (place === 'james') {
    return above(jamesTalkSpot, ABOVE_HEAD)
  }

  return null
}

function above(point: Point | undefined, height: number): Point | null {
  return point ? { x: point.x, y: point.y - height } : null
}

function enterArena(world: World): void {
  const x = world.player.x

  if (world.gatesClosed || x < (arena.left + 2) * TILE || x > arena.right * TILE) {
    return
  }

  if (!world.save.bossDefeated) {
    summonBoss(world)
  } else if (world.save.hasSword && !world.save.hordeCleared) {
    startHorde(world, REMATCH_PAUSE)
    sounds.shutter()
  }
}

function summonBoss(world: World): void {
  world.gatesClosed = true
  world.enemies.push(createBoss(BOSS_X, world.save.cycle))
  world.hud.bossName = BOSSES.sun.name
  world.hud.bossBubble.text = BOSSES.sun.line
  world.hud.bossVisible = true
  sounds.shutter()
  sounds.bossArrives()
  setMusicSection('boss')
}

const TIP_SAFE_RANGE = 120

function tipText(world: World): string {
  const player = world.player

  const danger = world.enemies.some((enemy) => {
    const isClose = Math.abs(enemy.x - player.x) < TIP_SAFE_RANGE

    return isClose && !enemy.dead && isAwake(enemy)
  })

  return danger ? '' : readableTip(world)
}
