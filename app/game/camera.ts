import {
  easeCamera,
  followTarget,
  rangeOf,
  shakeOffset,
  type Range,
  type View,
} from '#engine/camera'
import { clamp } from '#engine/math'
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

const FREE_ZONE = { left: 0.32, right: 0.68 }
const CATCH_UP = 0.25
const SLOW_PAN = 0.05
const SEWER_PAN = 0.08
const HEADROOM = 120

export function cameraRange(x: number): Range {
  return rangeOf(zoneAt(x), viewport.width)
}

function openLimits(world: World): Range {
  const [min, max] = cameraRange(world.player.x)

  return [Math.max(min, cameraStart(world.player.x)), Math.min(max, cameraEnd(world))]
}

function cameraLimits(world: World): Range {
  if (isBundleFight(world)) {
    return [PIT.left * TILE, (PIT.right + 1) * TILE - viewport.width]
  }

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

/** Returns the camera position that a scene needs, or null when the camera follows Daniel. */
function sceneShot(world: World, leftLimit: number): number | null {
  if (isPartyScene(world) || isWatchingBooks(world)) {
    return leftLimit
  }

  return crabShot(world) ?? jamesShot(world) ?? disguiseShot(world)
}

export function followPlayer(world: World): void {
  const target = followTarget(world.cameraX, world.player.x, viewport.width, FREE_ZONE)
  const limits = cameraLimits(world)

  const shot = sceneShot(world, limits[0])
  const follow = isPastShaft(world.player.x) ? SEWER_PAN : CATCH_UP

  const speed = shot === null ? follow : SLOW_PAN

  world.cameraX = easeCamera(world.cameraX, shot ?? target, limits, speed)
}

export function currentView(world: World, reduceMotion: boolean): View {
  const power = reduceMotion ? 0 : world.shake
  const shake = shakeOffset(power)
  const [min, max] = cameraRange(world.player.x)
  const x = world.cameraX

  return {
    x: Math.round(clamp(x + shake.x, Math.min(min, x), Math.max(max, x))),
    y: Math.round(clamp(world.player.y - HEADROOM, 0, WORLD_HEIGHT - VIEW_HEIGHT) + shake.y),
  }
}
