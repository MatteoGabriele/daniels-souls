import { TILE, VIEW_HEIGHT, WORLD_HEIGHT } from './constants'
import { isWatchingBooks } from './bookcase'
import { isBundleFight } from './bundleFight'
import { disguiseShot } from './disguise'
import { crabShot } from './crabTank'
import { jamesShot } from './james'
import { cameraEnd } from './jamesReveal'
import { arena, PIT, zoneAt } from './level'
import { isPartyScene } from './party'
import { cameraStart, isPastShaft } from './sewerMouth'
import type { World } from './world'
import { viewport } from './viewport'

export interface View {
  x: number
  y: number
}

const FREE_ZONE = { left: 0.32, right: 0.68 }
const CATCH_UP = 0.25
const SLOW_PAN = 0.05
const SEWER_PAN = 0.08
const HEADROOM = 120

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

export function cameraRange(x: number): [number, number] {
  const { left, right } = zoneAt(x)
  const spare = right - left - viewport.width
  return spare < 0 ? [left + spare / 2, left + spare / 2] : [left, left + spare]
}

function openLimits(world: World): [number, number] {
  const [min, max] = cameraRange(world.player.x)
  return [Math.max(min, cameraStart(world.player.x)), Math.min(max, cameraEnd(world))]
}

function cameraLimits(world: World): [number, number] {
  if (isBundleFight(world)) return [PIT.left * TILE, (PIT.right + 1) * TILE - viewport.width]
  if (!world.gatesClosed) {
    const [min, max] = openLimits(world)
    return [Math.max(cameraRange(world.player.x)[0], Math.min(min, world.cameraX)), max]
  }
  return [arena.left * TILE, (arena.right + 1) * TILE - viewport.width]
}

export function centerCamera(world: World): void {
  const [min, max] = openLimits(world)
  world.cameraX = clamp(world.player.x - viewport.width * 0.4, min, max)
}

export function followPlayer(world: World): void {
  const screenX = world.player.x - world.cameraX
  const freeLeft = viewport.width * FREE_ZONE.left
  const freeRight = viewport.width * FREE_ZONE.right
  let target = world.cameraX
  if (screenX < freeLeft) target = world.player.x - freeLeft
  if (screenX > freeRight) target = world.player.x - freeRight
  const [min, max] = cameraLimits(world)
  const shot = isPartyScene(world) || isWatchingBooks(world) ? min : crabShot(world) ?? jamesShot(world) ?? disguiseShot(world)
  const follow = isPastShaft(world.player.x) ? SEWER_PAN : CATCH_UP
  world.cameraX += (clamp(shot ?? target, min, max) - world.cameraX) * (shot === null ? follow : SLOW_PAN)
}

export function currentView(world: World, reduceMotion: boolean): View {
  const shake = reduceMotion ? 0 : world.shake
  const jitter = () => (shake ? (Math.random() * 2 - 1) * shake : 0)
  const [min, max] = cameraRange(world.player.x)
  const x = world.cameraX
  return {
    x: Math.round(clamp(x + jitter(), Math.min(min, x), Math.max(max, x))),
    y: Math.round(clamp(world.player.y - HEADROOM, 0, WORLD_HEIGHT - VIEW_HEIGHT) + jitter() * 0.5),
  }
}
