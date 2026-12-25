import { isAwake } from './agent'
import { GRAVITY, TILE } from './constants'
import type { Enemy } from './entities'
import type { Point } from './level'
import { isFloor, isSolid, type Blocked, type Body } from './physics'
import type { World } from './world'

export interface Dodge {
  vx: number
  vy: number
}

const DANGER_RANGE = 130
const NEAR = { agent: 26, boss: 50 }
const STRIKE_RANGE = 46
const HEIGHT = 30
const WAVE_RANGE = 28
const SHOT_RANGE = 30
const STRIKES = new Set<Enemy['state']>(['windup', 'charge', 'hop'])
const LEAP = { vx: 135, vy: -225 }
const LANDING_DROP = 3
const PATH_STEPS = 4

const isLive = (enemy: Enemy) => !enemy.dead && isAwake(enemy)

export function nearestDanger(world: World): Enemy | undefined {
  const { x } = world.player
  let nearest: Enemy | undefined
  for (const enemy of world.enemies) {
    if (!isLive(enemy) || Math.abs(enemy.x - x) > DANGER_RANGE) continue
    if (!nearest || Math.abs(enemy.x - x) < Math.abs(nearest.x - x)) nearest = enemy
  }
  return nearest
}

export function sensesThreat(world: World, body: Body): Point | undefined {
  const gapTo = (point: Point) => Math.abs(point.x - body.x)
  const levelWith = (point: Point) => Math.abs(point.y - body.y) < HEIGHT
  const enemy = world.enemies.find((candidate) => isLive(candidate) && levelWith(candidate) && gapTo(candidate) < reachOf(candidate))
  if (enemy) return enemy
  const wave = world.waves.find((candidate) => !candidate.friendly && levelWith(candidate) && gapTo(candidate) < WAVE_RANGE)
  return wave ?? world.shots.find((shot) => levelWith(shot) && gapTo(shot) < SHOT_RANGE)
}

function reachOf(enemy: Enemy): number {
  if (enemy.kind === 'boss') return NEAR.boss
  return STRIKES.has(enemy.state) ? STRIKE_RANGE : NEAR.agent
}

export function planDodge(body: Body, threatX: number, blocked: Blocked): Dodge {
  const away = Math.sign(body.x - threatX) || 1
  const direction = [away, -away].find((side) => landsSafely(body, side, blocked))
  return { vx: (direction ?? 0) * LEAP.vx, vy: LEAP.vy }
}

function landsSafely(body: Body, direction: number, blocked: Blocked): boolean {
  const distance = LEAP.vx * ((2 * -LEAP.vy) / GRAVITY)
  const row = Math.floor((body.y - 1) / TILE)
  for (let step = 1; step <= PATH_STEPS; step++) {
    const col = Math.floor((body.x + (direction * distance * step) / PATH_STEPS) / TILE)
    if (isSolid(col, row, blocked) || isSolid(col, row - 1, blocked)) return false
  }
  const landing = Math.floor((body.x + direction * distance) / TILE)
  return Array.from({ length: LANDING_DROP }, (_, drop) => row + 1 + drop).some((floor) => isFloor(landing, floor, blocked))
}
