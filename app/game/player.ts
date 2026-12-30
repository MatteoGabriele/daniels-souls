import { clamp } from '#engine/math'
import { playFootstep } from './audio/ambience/footsteps'
import { sounds } from './audio/sounds'
import { fitBody, isCrawling, updateCrawl } from './crawl'
import { crossed, HEAL_AT, HEAL_TIME, healElapsed, playDrinkSounds } from './drink'
import { JUMP_SPEED, TILE } from './constants'
import { horizontalInput, type HeldActions } from './input'
import { areaAt } from './level'
import { isFloor, stepBody } from './physics'
import { hasDoubleJump, maxHealth, runSpeed } from './state'
import type { Player } from './entities'
import type { World } from './world'

const DASH_SPEED = 240
const GROUND_ACCELERATION = 1100
const AIR_ACCELERATION = 700
const FOOTSTEPS_PER_SECOND = 3
const DRINK_WALK_SHARE = 0.3

export function updatePlayer(world: World, held: HeldActions, dt: number): void {
  const player = world.player
  const walkTime = player.walkTime

  tickTimers(world, dt)
  fitBody(player)

  if (player.onGround) {
    player.coyoteTime = 0.1
    player.airJumps = 0
    player.airDashReady = true
  }

  if (isCrawling(player)) {
    updateCrawl(world, horizontalInput(held), dt)
  } else if (player.healTime > 0) {
    updateHeal(world, held, dt)
  } else if (player.dashTime > 0) {
    updateDash(world, dt)
  } else if (player.stunned <= 0) {
    updateControl(world, held, dt)
  }

  stepBody(player, dt, world.blocked, player.dashTime <= 0)

  if (player.onGround && !player.wasOnGround) {
    sounds.land()
  }

  if (player.onGround) {
    player.knockedBack = false
  }

  player.wasOnGround = player.onGround

  if (stepped(player, walkTime)) {
    playFootstep(areaAt(player.x))
  }

  rememberSafeSpot(world)
}

function stepped(player: Player, before: number): boolean {
  if (!player.onGround || isCrawling(player) || Math.abs(player.vx) < 10) {
    return false
  }

  return (
    Math.floor(player.walkTime * FOOTSTEPS_PER_SECOND) !== Math.floor(before * FOOTSTEPS_PER_SECOND)
  )
}

function tickTimers(world: World, dt: number): void {
  const player = world.player

  player.invulnerable = Math.max(0, player.invulnerable - dt)
  player.dashCooldown = Math.max(0, player.dashCooldown - dt)
  player.stunned = Math.max(0, player.stunned - dt)
  player.jumpBuffer = Math.max(0, player.jumpBuffer - dt)
  player.coyoteTime = Math.max(0, player.coyoteTime - dt)
  player.brandish = Math.max(0, player.brandish - dt)
}

function updateHeal(world: World, held: HeldActions, dt: number): void {
  const player = world.player
  const direction = horizontalInput(held)

  player.vx = direction * runSpeed(world.save) * DRINK_WALK_SHARE

  if (direction !== 0) {
    player.walkTime += dt
  }

  const before = healElapsed(player)

  player.healTime = Math.max(0, player.healTime - dt)

  const after = healElapsed(player)

  playDrinkSounds(before, after)

  if (!crossed(before, after, HEAL_AT)) {
    return
  }

  player.health = Math.min(maxHealth(world.save), player.health + 2)
  sounds.heal()
}

function updateDash(world: World, dt: number): void {
  const player = world.player

  player.dashTime -= dt
  player.vx = player.facing * DASH_SPEED
  player.vy = 0
  player.trail.push({ x: player.x, y: player.y })

  if (player.trail.length > 4) {
    player.trail.shift()
  }

  if (player.dashTime > 0) {
    return
  }

  player.trail = []
  player.vx = player.facing * runSpeed(world.save) * 0.5
}

function updateControl(world: World, held: HeldActions, dt: number): void {
  const player = world.player
  const direction = unlockedInput(player, horizontalInput(held))
  const rooted = player.attack !== null && player.onGround

  if (direction !== 0 && !rooted) {
    player.facing = direction
  }

  const grip = rooted ? 0.35 : 1
  const target = direction * runSpeed(world.save) * grip
  const force = player.onGround ? GROUND_ACCELERATION : AIR_ACCELERATION
  const acceleration = force * dt

  player.vx += clamp(target - player.vx, -acceleration, acceleration)

  if (direction !== 0) {
    player.walkTime += dt
  }

  if (player.jumpBuffer > 0) {
    tryJump(world)
  }

  if (!held.has('jump') && player.vy < -120) {
    player.vy *= 0.82
  }
}

function unlockedInput(player: Player, direction: number): number {
  if (direction !== player.lockedDirection) {
    player.lockedDirection = 0
  }

  return player.lockedDirection === 0 ? direction : 0
}

function tryJump(world: World): void {
  const player = world.player

  if (player.coyoteTime > 0) {
    player.vy = -JUMP_SPEED
    player.coyoteTime = 0
    player.jumpBuffer = 0
    sounds.jump()

    return
  }

  if (!hasDoubleJump(world.save) || player.airJumps > 0) {
    return
  }

  player.vy = -JUMP_SPEED * 0.9
  player.airJumps = 1
  player.jumpBuffer = 0
  sounds.doubleJump()

  for (let i = 0; i < 8; i++) {
    world.particles.push({
      x: player.x,
      y: player.y,
      vx: (Math.random() - 0.5) * 80,
      vy: 20 + Math.random() * 30,
      life: 0.3,
      color: '#ffe9a8',
      gravity: 0,
      floor: null,
      size: 1,
    })
  }
}

export function startDash(world: World, held: HeldActions): void {
  const player = world.player

  if (player.dashCooldown > 0 || player.healTime > 0) {
    return
  }

  if (!player.onGround && !player.airDashReady) {
    return
  }

  const direction = horizontalInput(held)

  if (direction !== 0) {
    player.facing = direction
  }

  player.dashTime = 0.18
  player.dashCooldown = 0.45
  player.invulnerable = Math.max(player.invulnerable, 0.2)
  player.attack = null

  if (!player.onGround) {
    player.airDashReady = false
  }

  sounds.dash()
}

export function startHeal(world: World): boolean {
  const player = world.player

  if (!player.onGround || player.hotfixes <= 0 || player.healTime > 0) {
    return false
  }

  if (player.health >= maxHealth(world.save)) {
    return false
  }

  player.healTime = HEAL_TIME
  player.hotfixes--
  world.tips.heal = true

  return true
}

const SAFE_EDGE_MARGIN = 24

function rememberSafeSpot(world: World): void {
  const player = world.player

  if (!player.onGround || player.dead) {
    return
  }

  const row = Math.floor((player.y + 1) / TILE)
  const left = Math.floor((player.x - SAFE_EDGE_MARGIN) / TILE)
  const right = Math.floor((player.x + SAFE_EDGE_MARGIN) / TILE)
  const cols = Array.from({ length: right - left + 1 }, (_, i) => left + i)
  const firm = cols.every((col) => isFloor(col, row, world.blocked))

  if (firm) {
    player.safeSpot = { x: player.x, y: player.y }
  }
}
