import { TILE, VIEW_HEIGHT, VIEW_WIDTH, WORLD_HEIGHT } from './constants'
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

export interface View {
  x: number
  y: number
  height: number
}

const ZONE_LEFT = VIEW_WIDTH * 0.32
const ZONE_RIGHT = VIEW_WIDTH * 0.68
const CATCH_UP = 0.25
const SLOW_PAN = 0.05
const SEWER_PAN = 0.08
const HEADROOM = 120
const SHORT_HEADROOM = 60

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

export function cameraRange(x: number): [number, number] {
  const zone = zoneAt(x)
  return [zone.left, zone.right - VIEW_WIDTH]
}

function openLimits(world: World): [number, number] {
  const [min, max] = cameraRange(world.player.x)
  return [Math.max(min, cameraStart(world.player.x)), Math.min(max, cameraEnd(world))]
}

function cameraLimits(world: World): [number, number] {
  if (isBundleFight(world)) return [PIT.left * TILE, (PIT.right + 1) * TILE - VIEW_WIDTH]
  if (!world.gatesClosed) {
    const [min, max] = openLimits(world)
    return [Math.max(cameraRange(world.player.x)[0], Math.min(min, world.cameraX)), max]
  }
  return [arena.left * TILE, (arena.right + 1) * TILE - VIEW_WIDTH]
}

export function centerCamera(world: World): void {
  const [min, max] = openLimits(world)
  world.cameraX = clamp(world.player.x - VIEW_WIDTH * 0.4, min, max)
}

export function followPlayer(world: World): void {
  const screenX = world.player.x - world.cameraX
  let target = world.cameraX
  if (screenX < ZONE_LEFT) target = world.player.x - ZONE_LEFT
  if (screenX > ZONE_RIGHT) target = world.player.x - ZONE_RIGHT
  const [min, max] = cameraLimits(world)
  const shot = isPartyScene(world) || isWatchingBooks(world) ? min : crabShot(world) ?? jamesShot(world) ?? disguiseShot(world)
  const follow = isPastShaft(world.player.x) ? SEWER_PAN : CATCH_UP
  world.cameraX += (clamp(shot ?? target, min, max) - world.cameraX) * (shot === null ? follow : SLOW_PAN)
}

export function currentView(world: World, height: number, reduceMotion: boolean): View {
  const shake = reduceMotion ? 0 : world.shake
  const jitter = () => (shake ? (Math.random() * 2 - 1) * shake : 0)
  const [min, max] = cameraRange(world.player.x)
  const x = world.cameraX
  const headroom = height < VIEW_HEIGHT ? SHORT_HEADROOM : HEADROOM
  return {
    x: Math.round(clamp(x + jitter(), Math.min(min, x), Math.max(max, x))),
    y: Math.round(clamp(world.player.y - headroom, 0, WORLD_HEIGHT - height) + jitter() * 0.5),
    height,
  }
}
