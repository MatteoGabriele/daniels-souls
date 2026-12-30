import { shareBetween } from '#engine/math'
import { sounds } from './audio/sounds'
import { isBroken } from './breakables'
import { centerCamera } from './camera'
import { bringCat } from './cat'
import { gatherFollowers } from './followers'
import { LIFT_CALL, shutLift } from './liftDoors'
import {
  archiveLift,
  atticDoor,
  atticHole,
  floorY,
  liftSpot,
  mainDoors,
  QUENCH_DOOR_COLS,
  roofDoor,
  ROOFTOP_OPEN,
  ropeSpot,
  sewerHatch,
  watchHatch,
  type Point,
} from './level'
import { TILE } from './constants'
import { OPEN_TIME } from './doorSwing'
import type { World } from './world'

export type DoorKind = 'lift' | 'iron' | 'rope' | 'steel' | 'hatch'

export type Stairs = 'up' | 'down'

type Lock = 'oneWay' | 'panel'

export interface Doorway extends Point {
  kind: DoorKind
  leadsTo: number
  lock?: Lock
  stairs?: Stairs
}

export interface Crossing {
  target: Point
  time: number
  door?: Doorway
  onArrive?: (world: World) => void
}

const REACH = 12
const DARK = { from: 0, to: 0.35 }
const SLIDING_DARK = { from: 0.45, to: 0.75 }
const WALK_IN_SPEED = 45
const ARRIVAL_SHIELD = 1.2

const doorAt = (col: number) => ({ x: col * TILE + 8, y: floorY(col) })

export const DOORWAYS: Doorway[] = [
  { ...liftSpot, kind: 'lift', leadsTo: 1 },
  { ...archiveLift, kind: 'lift', leadsTo: 0, lock: 'oneWay' },
  { ...doorAt(236), kind: 'iron', leadsTo: 3, stairs: 'down' },
  { ...doorAt(QUENCH_DOOR_COLS.left), kind: 'iron', leadsTo: 2, stairs: 'up' },
  { ...doorAt(259), kind: 'iron', leadsTo: 5, stairs: 'down' },
  { ...doorAt(QUENCH_DOOR_COLS.right), kind: 'iron', leadsTo: 4, stairs: 'up' },
  { ...ropeSpot, kind: 'rope', leadsTo: 7, lock: 'panel' },
  { ...atticHole, kind: 'rope', leadsTo: 6 },
  { ...atticDoor, kind: 'iron', leadsTo: 9, stairs: 'up' },
  { ...roofDoor, kind: 'iron', leadsTo: 8, stairs: 'down' },
  { ...mainDoors.officeEnd, kind: 'steel', leadsTo: 11 },
  { ...mainDoors.servers, kind: 'steel', leadsTo: 10 },
  { ...sewerHatch, kind: 'hatch', leadsTo: 13 },
  { ...watchHatch, kind: 'hatch', leadsTo: 12 },
]

export const isSliding = (door: Doorway) => door.kind === 'steel'

function isShut(world: World, door: Doorway): boolean {
  if (door.lock === 'panel') {
    return !ROOFTOP_OPEN || !isBroken(world, 'ceilingPanel')
  }

  return door.lock === 'oneWay'
}

export const isCrossing = (world: World) => world.crossing !== null

export function nearbyDoorway(world: World): Doorway | undefined {
  const player = world.player

  if (!player.onGround) {
    return undefined
  }

  const doorway = DOORWAYS.find((door) => {
    const isInReach = Math.abs(player.x - door.x) < REACH
    const isOnSameFloor = Math.abs(player.y - door.y) < 2

    return isInReach && isOnSameFloor && !isShut(world, door)
  })

  return doorway
}

export function enterDoorway(world: World): void {
  const door = nearbyDoorway(world)
  const target = door && DOORWAYS[door.leadsTo]

  if (!target || world.player.healTime > 0) {
    return
  }

  world.crossing = {
    target,
    time: door.kind === 'lift' ? -LIFT_CALL : 0,
    door,
    onArrive: target.lock === 'oneWay' ? shutLift : undefined,
  }

  world.hud.prompt = ''
  Object.assign(world.player, { vx: 0, vy: 0, attack: null, dashTime: 0, trail: [] })

  if (door.kind === 'rope') {
    sounds.rung()
  } else if (isSliding(door)) {
    sounds.slidingDoor()
  } else if (door.kind === 'lift') {
    sounds.liftDoors()
  } else {
    sounds.ironDoor()
  }
}

export function updateCrossing(world: World, dt: number): void {
  const crossing = world.crossing

  if (!crossing) {
    return
  }

  crossing.time += dt

  const { door, target } = crossing
  const sliding = door !== undefined && isSliding(door)
  const dark = sliding ? SLIDING_DARK : DARK

  if (sliding) {
    walkIn(world, door, dt)
  }

  world.fade = shareBetween(crossing.time, dark.from, dark.to)

  if (crossing.time < dark.to) {
    return
  }

  const { x, y } = target

  if (sliding) {
    gatherFollowers(world, door, target)
    world.doorSwing = { x, time: OPEN_TIME }
  }

  Object.assign(world.player, {
    x,
    y,
    vx: 0,
    onGround: true,
    wasOnGround: true,
    safeSpot: { x, y },
    invulnerable: ARRIVAL_SHIELD,
  })

  world.crossing = null
  bringCat(world)
  centerCamera(world)
  crossing.onArrive?.(world)
}

function walkIn(world: World, door: Doorway, dt: number): void {
  const player = world.player
  const dx = door.x - player.x
  const step = Math.min(Math.abs(dx), WALK_IN_SPEED * dt)

  player.x += Math.sign(dx) * step

  if (step > 0) {
    player.facing = Math.sign(dx)
  }

  player.vx = player.facing * WALK_IN_SPEED
  player.walkTime += dt
}
