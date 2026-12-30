import { clamp } from '#engine/math'
import { sounds } from './audio/sounds'
import { GRAVITY, TILE } from './constants'
import { setState } from './enemies'
import type { Enemy } from './entities'
import { groundImpact, type Impact } from './impact'
import { LOFT, LOFT_X, type Point } from './level'
import type { World } from './world'

export interface Toss {
  slab: number
  slabs: number
}

export const TOSS = { tear: 0.4, lift: 0.5, again: 0.62, swing: 0.32, release: 0.07 }

export const LEGS_HALF = 56
export const ROAM = { left: LOFT_X + LEGS_HALF, right: LOFT.right * TILE - LEGS_HALF }

const GAP = { least: 70, ideal: 92, most: 125 }
const HOP_SPEED = 330
const HOP_TIME = (2 * HOP_SPEED) / GRAVITY
const CLAW = { floor: { x: 44, y: 3 }, high: { x: 30, y: 58 }, out: { x: 57, y: 35 } }
const FLIGHT = { base: 0.62, perPixel: 0.0014 }
const SLAB_GRAVITY = 520
const AIM_AHEAD = 0.7
const TEAR: Impact = { radius: 7, chunks: 12, dust: 10, fallingRocks: 0, shake: 4 }

const clampToRoom = (x: number) => clamp(x, ROAM.left, ROAM.right)

export const isTearing = ({ toss, timer }: Enemy) => toss?.slab === 1 && timer > TOSS.lift

export const isHoldingSlab = (enemy: Enemy) => {
  if (enemy.toss === undefined) {
    return false
  }

  if (enemy.state === 'tossWindup') {
    return !isTearing(enemy)
  }

  return enemy.state === 'toss' && !enemy.struckPlayer
}

export function slabPlace(enemy: Enemy): Point {
  const spot = enemy.state === 'toss' ? CLAW.out : CLAW.high

  return { x: enemy.x + enemy.facing * spot.x, y: enemy.y - spot.y }
}

export function startThrow(enemy: Enemy, playerX: number, slabs: number): void {
  enemy.toss = { slab: 1, slabs }

  const side = Math.sign(enemy.x - playerX) || 1
  const gap = Math.abs(enemy.x - playerX)

  if (gap > GAP.least && gap < GAP.most) {
    windUp(enemy)

    return
  }

  const sameSide = clampToRoom(playerX + side * GAP.ideal)

  const hasRoom = Math.abs(sameSide - playerX) > GAP.least
  const target = hasRoom ? sameSide : clampToRoom(playerX - side * GAP.ideal)

  Object.assign(enemy, { vx: (target - enemy.x) / HOP_TIME, vy: -HOP_SPEED, onGround: false })
  setState(enemy, 'hop', HOP_TIME, sounds.clawSwing)
}

export function landHop(world: World, enemy: Enemy): void {
  enemy.vx = 0
  groundImpact(world, enemy.x, enemy.y, TEAR)
  windUp(enemy)
}

function windUp(enemy: Enemy): void {
  enemy.vx = 0
  setState(enemy, 'tossWindup', TOSS.tear + TOSS.lift)
}

export function windUpSlab(world: World, enemy: Enemy, dt: number): void {
  enemy.vx = 0
  enemy.facing = Math.sign(world.player.x - enemy.x) || enemy.facing

  if (!enemy.toss) {
    return
  }

  const tornAt = enemy.toss.slab === 1 ? TOSS.lift : TOSS.again - dt

  if (enemy.timer <= tornAt && enemy.timer + dt > tornAt) {
    groundImpact(world, enemy.x + enemy.facing * CLAW.floor.x, enemy.y, TEAR)
    sounds.clawRaise()
  }

  if (enemy.timer > 0) {
    return
  }

  enemy.struckPlayer = false
  setState(enemy, 'toss', TOSS.swing, sounds.clawSwing)
}

export function swingSlab(world: World, enemy: Enemy): boolean {
  enemy.vx = 0

  const { toss } = enemy

  if (!toss) {
    return true
  }

  if (!enemy.struckPlayer && TOSS.swing - enemy.timer >= TOSS.release) {
    launchSlab(world, enemy, toss)
    enemy.struckPlayer = true
  }

  if (enemy.timer > 0) {
    return false
  }

  if (toss.slab >= toss.slabs) {
    return true
  }

  toss.slab++
  setState(enemy, 'tossWindup', TOSS.again)

  return false
}

function launchSlab(world: World, enemy: Enemy, toss: Toss): void {
  const { player, shots } = world
  const { x, y } = slabPlace(enemy)
  const flight = FLIGHT.base + Math.abs(player.x - x) * FLIGHT.perPixel
  const aimsAhead = toss.slab % 2 === 0
  const ahead = aimsAhead ? player.vx * flight * AIM_AHEAD : 0
  const landing = { x: player.x + ahead, y: enemy.y }

  shots.push({
    x,
    y,
    vx: (landing.x - x) / flight,
    vy: (landing.y - y) / flight - (SLAB_GRAVITY * flight) / 2,
    gravity: SLAB_GRAVITY,
    time: 0,
    landing,
  })
}
