import { sounds } from './audio/sounds'
import { brake, isWayClear, steer } from './catMotion'
import { findLeap } from './catLeap'
import { TILE, WORLD_HEIGHT } from './constants'
import type { Enemy } from './entities'
import { isLava, LAVA_Y, type Point } from './level'
import { nearestDanger, planDodge, sensesThreat } from './matteoDodge'
import { isSolid, stepBody, type Body } from './physics'
import { createSweep, inSameHalf, updateSweep, type Sweep } from './agentScan'
import { burst, type World } from './world'

export interface Matteo extends Body {
  facing: number
  mode: 'walk' | 'hop' | 'dodge'
  hopVx: number
  airTime: number
  walkTime: number
  heading: number
  turnTime: number
  planWait: number
  strandedTime: number
  dodgeRest: number
  sweep: Sweep
  spotted: Map<Enemy, number>
}

export const HOP_OUT = { vx: 8, vy: -210 }

const LEAD = 46
const SCENE_DISTANCE = 44
const ARRIVE = 6
const REST_RANGE = 58
const REST_GAP = 14
const SAME_LEVEL = 6
const TURN_TIME = 0.35
const WALK = { base: 40, gain: 4, sprint: 185 }
const LEAP_REACH = 6
const PLAN_WAIT = 0.2
const LEASH = 230
const STRANDED_GAP = 56
const STRANDED_LIMIT = 2.2
const DODGE_REST = 0.3
const POOF = '#7dffc0'

export const createMatteo = (spot: Point): Matteo => ({
  x: spot.x, y: spot.y, width: 8, height: 17, vx: 0, vy: 0, onGround: false, hitWall: 0,
  facing: 1, mode: 'walk', hopVx: 0, airTime: 0, walkTime: 0, heading: 1, turnTime: 0, planWait: 0, strandedTime: 0, dodgeRest: 0,
  sweep: createSweep(), spotted: new Map(),
})

const isStaged = (world: World) => world.heroScene !== null || world.unplug !== null

export function updateMatteo(world: World, dt: number): void {
  const matteo = world.matteo
  if (!matteo) return
  matteo.planWait -= dt
  matteo.dodgeRest -= dt
  if (matteo.onGround) act(world, matteo, dt)
  else fly(matteo, dt)
  stepBody(matteo, dt, world.blocked)
  if (matteo.onGround && matteo.mode !== 'walk') land(matteo)
  updateSweep(world, matteo, dt)
  if (world.player.onGround && !world.climb && !isStaged(world) && isLost(world, matteo, dt)) regroup(world, matteo)
}

function fly(matteo: Matteo, dt: number): void {
  matteo.airTime += dt
  if (matteo.mode !== 'walk') matteo.vx = matteo.hopVx
}

function land(matteo: Matteo): void {
  if (matteo.mode === 'dodge') matteo.dodgeRest = DODGE_REST
  Object.assign(matteo, { mode: 'walk', vx: matteo.vx * 0.3 })
}

function act(world: World, matteo: Matteo, dt: number): void {
  if (!isStaged(world) && matteo.dodgeRest <= 0) {
    const threat = sensesThreat(world, matteo)
    if (threat) {
      const dodge = planDodge(matteo, threat.x, world.blocked)
      jump(matteo, 'dodge', dodge.vx, dodge.vy)
      sounds.catHop()
      return
    }
  }
  follow(world, matteo, dt)
}

function jump(matteo: Matteo, mode: Matteo['mode'], vx: number, vy: number): void {
  Object.assign(matteo, { mode, hopVx: vx, vx, vy, airTime: 0, onGround: false })
  if (vx !== 0) matteo.facing = Math.sign(vx)
}

function follow(world: World, matteo: Matteo, dt: number): void {
  turnHeading(world, matteo, dt)
  const danger = nearestDanger(world)
  const goal = goalOf(world, matteo, danger)
  const dx = goal.x - matteo.x
  const level = Math.abs(goal.y - matteo.y) < SAME_LEVEL
  if (!danger && !isStaged(world) && level && canRest(world, matteo)) {
    brake(matteo, dt)
    if (Math.abs(matteo.vx) < 8) matteo.facing = matteo.heading
    return
  }
  if (!level && world.player.onGround && tryLeap(world, matteo, goal)) return
  if (Math.abs(dx) < ARRIVE) {
    brake(matteo, dt)
    if (danger) matteo.facing = Math.sign(danger.x - matteo.x) || matteo.facing
    return
  }
  const direction = Math.sign(dx)
  if (!isWayClear(matteo, direction, world.blocked)) {
    brake(matteo, dt)
    tryLeap(world, matteo, goal)
    return
  }
  matteo.facing = direction
  matteo.walkTime += dt
  steer(matteo, direction * Math.min(WALK.sprint, WALK.base + Math.abs(dx) * WALK.gain), dt)
}

function turnHeading(world: World, matteo: Matteo, dt: number): void {
  const direction = Math.abs(world.player.vx) > 20 ? Math.sign(world.player.vx) : matteo.heading
  matteo.turnTime = direction === matteo.heading ? 0 : matteo.turnTime + dt
  if (matteo.turnTime < TURN_TIME) return
  matteo.heading = direction
  matteo.turnTime = 0
}

function goalOf(world: World, matteo: Matteo, danger: Point | undefined): Point {
  const player = world.player
  if (isStaged(world)) return { x: player.x - player.facing * SCENE_DISTANCE, y: matteo.y }
  const side = danger ? Math.sign(player.x - danger.x) || -player.facing : matteo.heading
  return { x: player.x + (hasRoom(world, side) ? side : -side) * LEAD, y: player.y }
}

function hasRoom(world: World, side: number): boolean {
  const { x, y } = world.player
  const row = Math.floor((y - 1) / TILE)
  return [LEAD / 3, (LEAD * 2) / 3, LEAD].every((distance) => {
    const col = Math.floor((x + side * distance) / TILE)
    return !isSolid(col, row, world.blocked) || !isSolid(col, row - 1, world.blocked)
  })
}

function canRest(world: World, matteo: Matteo): boolean {
  const gap = Math.abs(world.player.x - matteo.x)
  return Math.abs(world.player.vx) < 20 && gap > REST_GAP && gap < REST_RANGE
}

function tryLeap(world: World, matteo: Matteo, goal: Point): boolean {
  if (matteo.planWait > 0) return false
  matteo.planWait = PLAN_WAIT
  const leap = findLeap(matteo, goal, LEAP_REACH, world.blocked)
  if (!leap) return false
  jump(matteo, 'hop', leap.vx, leap.vy)
  return true
}

function isLost(world: World, matteo: Matteo, dt: number): boolean {
  const player = world.player
  if (matteo.y > WORLD_HEIGHT || (isLava(Math.floor(matteo.x / TILE)) && matteo.y > LAVA_Y - 4)) return true
  if (!inSameHalf(player.x, matteo.x)) return true
  const gap = Math.abs(player.x - matteo.x)
  const apart = gap > STRANDED_GAP || Math.abs(player.y - matteo.y) > TILE * 2.5
  matteo.strandedTime = apart && Math.abs(matteo.vx) < 10 ? matteo.strandedTime + dt : 0
  return gap > LEASH || matteo.strandedTime > STRANDED_LIMIT
}

function regroup(world: World, matteo: Matteo): void {
  const spot = world.player.safeSpot
  const { spotted, sweep, heading } = matteo
  burst(world, matteo.x, matteo.y - 8, POOF, 6, 40)
  Object.assign(matteo, createMatteo(spot), { spotted, sweep, heading, facing: heading, mode: 'hop', vy: -150 })
  burst(world, spot.x, spot.y - 8, POOF, 6, 40)
}
