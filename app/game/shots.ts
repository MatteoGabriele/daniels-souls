import { sounds } from './audio/sounds'
import { hurtPlayer } from './combat'
import { TILE, WORLD_HEIGHT } from './constants'
import type { Enemy, Shot } from './entities'
import { OUTFIT_TRAITS, type ShotKind } from './outfits'
import { isFloor, overlaps, type Box } from './physics'
import { burst, type World } from './world'

const BONE_GRAVITY = 420
const BONE_FLIGHT = 0.75
const VOLLEY_SPREAD = 26
const MAX_AGE = 3

function launch(world: World, kind: ShotKind, x: number, y: number, targetX: number, flight: number): void {
  const rise = world.player.y - 8 - y
  const vy = (rise - 0.5 * BONE_GRAVITY * flight ** 2) / flight
  world.shots.push({ kind, x, y, vx: (targetX - x) / flight, vy, gravity: BONE_GRAVITY, time: 0 })
}

export function throwShot(world: World, enemy: Enemy): void {
  const kind = OUTFIT_TRAITS[enemy.outfit].shot
  const hand = kind === 'martini' ? -enemy.facing * 3 : -enemy.facing * 2
  launch(world, kind, enemy.x + hand, enemy.y - 21, world.player.x, BONE_FLIGHT)
  sounds.boneThrow()
}

export function throwBoneVolley(world: World, enemy: Enemy, count: number): void {
  const spread = (count - 1) / 2
  for (let i = 0; i < count; i++) {
    const offset = i - spread
    launch(world, 'bone', enemy.x + enemy.facing * 2, enemy.y - 36, world.player.x + offset * VOLLEY_SPREAD, 0.9 + Math.abs(offset) * 0.1)
  }
  sounds.boneThrow()
  sounds.boneRattle()
}

export function updateShots(world: World, dt: number): void {
  const player = world.player
  world.shots = world.shots.filter((shot) => {
    shot.time += dt
    shot.vy += shot.gravity * dt
    shot.x += shot.vx * dt
    shot.y += shot.vy * dt
    if (Math.abs(shot.x - player.x) < 6 && shot.y > player.y - 20 && shot.y < player.y + 2) {
      hurtPlayer(world, shot.x)
      breakShot(world, shot)
      return false
    }
    const landed = shot.vy > 0 && isFloor(Math.floor(shot.x / TILE), Math.floor(shot.y / TILE), world.blocked)
    if (landed) breakShot(world, shot)
    return !landed && shot.time < MAX_AGE && shot.y < WORLD_HEIGHT
  })
}

export function cutShots(world: World, hitbox: Box): void {
  world.shots = world.shots.filter((shot) => {
    if (!overlaps(hitbox, { left: shot.x - 3, top: shot.y - 4, right: shot.x + 3, bottom: shot.y + 2 })) return true
    breakShot(world, shot)
    burst(world, shot.x, shot.y, '#ffffff', 6, 90)
    return false
  })
}

function breakShot(world: World, shot: Shot): void {
  if (shot.kind === 'martini') {
    burst(world, shot.x, shot.y - 2, '#bfe6ff', 8, 80, 300)
    burst(world, shot.x, shot.y - 2, '#d8f0a0', 3, 50, 300)
    sounds.glassShatter()
    return
  }
  burst(world, shot.x, shot.y - 2, '#e0d8c0', 6, 60, 300)
  sounds.boneClack()
}
