import { sounds } from './audio/sounds'
import { hurtPlayer } from './combat'
import { TILE, WORLD_HEIGHT } from './constants'
import type { Enemy, Shot } from './entities'
import { isFloor, overlaps, type Box } from './physics'
import { burst, type World } from './world'

const NOTE_GRAVITY = 260
const NOTE_FLIGHT = 0.9
const BONE_GRAVITY = 420
const BONE_FLIGHT = 0.75
const MAX_AGE = 3

export function fireNotes(world: World, enemy: Enemy, count: number): void {
  const bellX = enemy.x - enemy.facing * 12
  const bellY = enemy.y - 26
  const spread = (count - 1) / 2
  for (let i = 0; i < count; i++) {
    const targetX = world.player.x + (i - spread) * 26
    world.shots.push({ kind: 'note', x: bellX, y: bellY, vx: (targetX - bellX) / NOTE_FLIGHT, vy: -190 - Math.abs(i - spread) * 20, gravity: NOTE_GRAVITY, time: 0 })
  }
  sounds.saxBlast()
}

export function throwBone(world: World, enemy: Enemy): void {
  const player = world.player
  const x = enemy.x - enemy.facing * 2
  const y = enemy.y - 21
  const rise = player.y - 8 - y
  const vy = (rise - 0.5 * BONE_GRAVITY * BONE_FLIGHT ** 2) / BONE_FLIGHT
  world.shots.push({ kind: 'bone', x, y, vx: (player.x - x) / BONE_FLIGHT, vy, gravity: BONE_GRAVITY, time: 0 })
  sounds.boneThrow()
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
  if (shot.kind !== 'bone') return
  burst(world, shot.x, shot.y - 2, '#e0d8c0', 6, 60, 300)
  sounds.boneClack()
}
