import { TILE, VIEW_HEIGHT, VIEW_WIDTH, WORLD_HEIGHT } from './constants'
import { isWatchingBooks } from './bookcase'
import { disguiseShot } from './disguise'
import { crabShot } from './crabTank'
import { jamesShot } from './james'
import { cameraEnd } from './jamesReveal'
import { arena, zoneAt } from './level'
import { isPartyScene } from './party'
import type { World } from './world'

export interface View {
  x: number
  y: number
}

const ZONE_LEFT = VIEW_WIDTH * 0.32
const ZONE_RIGHT = VIEW_WIDTH * 0.68
const CATCH_UP = 0.25
const SLOW_PAN = 0.05

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

export function cameraRange(x: number): [number, number] {
  const zone = zoneAt(x)
  return [zone.left, zone.right - VIEW_WIDTH]
}

function openLimits(world: World): [number, number] {
  const [min, max] = cameraRange(world.player.x)
  return [min, Math.min(max, cameraEnd(world))]
}

function cameraLimits(world: World): [number, number] {
  if (!world.gatesClosed) return openLimits(world)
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
  world.cameraX += (clamp(shot ?? target, min, max) - world.cameraX) * (shot === null ? CATCH_UP : SLOW_PAN)
}

export function currentView(world: World, reduceMotion: boolean): View {
  const shake = reduceMotion ? 0 : world.shake
  const jitter = () => (shake ? (Math.random() * 2 - 1) * shake : 0)
  const [min, max] = cameraRange(world.player.x)
  const x = world.cameraX
  return {
    x: Math.round(clamp(x + jitter(), Math.min(min, x), Math.max(max, x))),
    y: Math.round(clamp(world.player.y - 120, 0, WORLD_HEIGHT - VIEW_HEIGHT) + jitter() * 0.5),
  }
}
