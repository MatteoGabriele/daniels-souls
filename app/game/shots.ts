import type { Box } from '#engine/math'
import { overlaps } from '#engine/physics'
import { sounds } from './audio/sounds'
import { hurtPlayer } from './combat'
import { TILE, WORLD_HEIGHT } from './constants'
import type { Enemy, Shot } from './entities'
import { isFloor } from './physics'
import { isPaper, layPaper, tearPaper } from './bundlePaper'
import { crumble, isSlab, SLAB_REACH } from './slab'
import { burst, type World } from './world'

const GRAVITY = 420
const VOLLEY_SPREAD = 26
const MAX_AGE = 3
const PAPER = '#e6edf5'
const DIFF = ['#3ad070', '#ff5a5a']

function launch(world: World, x: number, y: number, targetX: number, flight: number): void {
  const rise = world.player.y - 8 - y
  const vy = (rise - 0.5 * GRAVITY * flight ** 2) / flight

  world.shots.push({ x, y, vx: (targetX - x) / flight, vy, gravity: GRAVITY, time: 0 })
}

export function throwPullRequestVolley(world: World, enemy: Enemy, count: number): void {
  const spread = (count - 1) / 2

  for (let i = 0; i < count; i++) {
    const offset = i - spread

    launch(
      world,
      enemy.x + enemy.facing * 2,
      enemy.y - 36,
      world.player.x + offset * VOLLEY_SPREAD,
      0.9 + Math.abs(offset) * 0.1,
    )
  }

  sounds.prThrow()
  sounds.agentBeep()
}

export function updateShots(world: World, dt: number): void {
  const player = world.player

  world.shots = world.shots.filter((shot) => {
    shot.time += dt
    shot.vy += shot.gravity * dt
    shot.x += shot.vx * dt
    shot.y += shot.vy * dt

    const reach = isSlab(shot) ? SLAB_REACH : 6

    if (Math.abs(shot.x - player.x) < reach && shot.y > player.y - 20 && shot.y < player.y + 2) {
      hurtPlayer(world, shot.x)
      tearShot(world, shot)

      return false
    }

    if (shot.liesUntil !== undefined) {
      if (shot.time < shot.liesUntil) {
        return true
      }

      tearShot(world, shot)

      return false
    }

    const landed =
      shot.vy > 0 && isFloor(Math.floor(shot.x / TILE), Math.floor(shot.y / TILE), world.blocked)

    if (landed && isPaper(shot) && layPaper(shot, world.blocked)) {
      return true
    }

    if (landed) {
      tearShot(world, shot)
    }

    return !landed && shot.time < MAX_AGE && shot.y < WORLD_HEIGHT
  })
}

export function cutShots(world: World, hitbox: Box): void {
  world.shots = world.shots.filter((shot) => {
    if (
      !overlaps(hitbox, {
        left: shot.x - 4,
        top: shot.y - 6,
        right: shot.x + 4,
        bottom: shot.y + 1,
      })
    ) {
      return true
    }

    tearShot(world, shot)
    burst(world, shot.x, shot.y, '#ffffff', 6, 90)

    return false
  })
}

function tearShot(world: World, shot: Shot): void {
  if (isSlab(shot)) {
    crumble(world, shot)

    return
  }

  if (isPaper(shot)) {
    tearPaper(world, shot)

    return
  }

  burst(world, shot.x, shot.y - 3, PAPER, 8, 70, 300)

  for (const color of DIFF) {
    burst(world, shot.x, shot.y - 3, color, 2, 50, 300)
  }

  sounds.prTear()
}
