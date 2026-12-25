import { sounds } from './audio/sounds'
import { isBroken } from './breakables'
import { centerCamera } from './camera'
import { bringCat } from './cat'
import { gatherFollowers } from './followers'
import { isLiftBlocked } from './junk'
import { atticDoor, atticHole, floorY, liftSpot, mainDoors, QUENCH_DOOR_COLS, quenchLift, roofDoor, ROOFTOP_OPEN, ropeSpot, type Point } from './level'
import { TILE } from './constants'
import { OPEN_TIME } from './doorSwing'
import { TEAR, updateTear } from './tape'
import type { World } from './world'

export type DoorKind = 'lift' | 'iron' | 'rope' | 'glass' | 'steel'

export type Stairs = 'up' | 'down'

type Lock = 'tape' | 'inside' | 'panel'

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
}

const REACH = 12
const DARK = { from: 0, to: 0.35 }
const SLIDING_DARK = { from: 0.45, to: 0.75 }
const WALK_IN_SPEED = 45
const ARRIVAL_SHIELD = 1.2

const doorAt = (col: number) => ({ x: col * TILE + 8, y: floorY(col) })

export const DOORWAYS: Doorway[] = [
  { ...liftSpot, kind: 'lift', leadsTo: 1, lock: 'tape' },
  { ...doorAt(258), kind: 'lift', leadsTo: 0 },
  { ...doorAt(141), kind: 'iron', leadsTo: 3, stairs: 'down' },
  { ...doorAt(QUENCH_DOOR_COLS.left), kind: 'iron', leadsTo: 2, stairs: 'up' },
  { ...doorAt(164), kind: 'iron', leadsTo: 5, stairs: 'down' },
  { ...doorAt(QUENCH_DOOR_COLS.right), kind: 'iron', leadsTo: 4, stairs: 'up' },
  { ...doorAt(286), kind: 'lift', leadsTo: 7 },
  { ...quenchLift, kind: 'lift', leadsTo: 6, lock: 'inside' },
  { ...ropeSpot, kind: 'rope', leadsTo: 9, lock: 'panel' },
  { ...atticHole, kind: 'rope', leadsTo: 8 },
  { ...atticDoor, kind: 'iron', leadsTo: 11, stairs: 'up' },
  { ...roofDoor, kind: 'iron', leadsTo: 10, stairs: 'down' },
  { ...mainDoors.campus, kind: 'glass', leadsTo: 13 },
  { ...mainDoors.officeStart, kind: 'glass', leadsTo: 12 },
  { ...mainDoors.officeEnd, kind: 'steel', leadsTo: 15 },
  { ...mainDoors.servers, kind: 'steel', leadsTo: 14 },
  { ...mainDoors.peaks, kind: 'steel', leadsTo: 17 },
  { ...mainDoors.dataCenter, kind: 'steel', leadsTo: 16 },
]

export const isSliding = (door: Doorway) => door.kind === 'glass' || door.kind === 'steel'

function isShut(world: World, door: Doorway): boolean {
  if (door.lock === 'tape') return isLiftBlocked(world)
  if (door.lock === 'panel') return !ROOFTOP_OPEN || !isBroken(world, 'ceilingPanel')
  return door.lock === 'inside' && !world.save.quenchLiftOpen
}

export const isCrossing = (world: World) => world.crossing !== null

export function nearbyDoorway(world: World): Doorway | undefined {
  const player = world.player
  if (!player.onGround) return undefined
  return DOORWAYS.find((door) => Math.abs(player.x - door.x) < REACH && Math.abs(player.y - door.y) < 2 && !isShut(world, door))
}

export function enterDoorway(world: World): void {
  const door = nearbyDoorway(world)
  const target = door && DOORWAYS[door.leadsTo]
  if (!target || world.player.healTime > 0) return
  const taped = door.lock === 'tape' && !world.save.liftOpen
  if (target.lock === 'inside') world.save.quenchLiftOpen = true
  world.crossing = { target, time: taped ? -TEAR.end : 0, door }
  world.hud.prompt = ''
  Object.assign(world.player, { vx: 0, vy: 0, attack: null, dashTime: 0, trail: [] })
  if (door.kind === 'rope') sounds.rung()
  else if (isSliding(door)) sounds.slidingDoor()
  else if (!taped) sounds.ironDoor()
}

export function updateCrossing(world: World, dt: number): void {
  const crossing = world.crossing
  if (!crossing) return
  const before = crossing.time
  crossing.time += dt
  if (before < 0) updateTear(world, before + TEAR.end, crossing.time + TEAR.end)
  const { door, target } = crossing
  const sliding = door !== undefined && isSliding(door)
  const dark = sliding ? SLIDING_DARK : DARK
  if (sliding) walkIn(world, door, dt)
  world.fade = Math.max(0, Math.min(1, (crossing.time - dark.from) / (dark.to - dark.from)))
  if (crossing.time < dark.to) return
  const { x, y } = target
  if (sliding) {
    gatherFollowers(world, door, target)
    world.doorSwing = { x, time: OPEN_TIME }
  }
  Object.assign(world.player, { x, y, vx: 0, onGround: true, wasOnGround: true, safeSpot: { x, y }, invulnerable: ARRIVAL_SHIELD })
  world.crossing = null
  bringCat(world)
  centerCamera(world)
}

function walkIn(world: World, door: Doorway, dt: number): void {
  const player = world.player
  const dx = door.x - player.x
  const step = Math.min(Math.abs(dx), WALK_IN_SPEED * dt)
  player.x += Math.sign(dx) * step
  if (step > 0) player.facing = Math.sign(dx)
  player.vx = player.facing * WALK_IN_SPEED
  player.walkTime += dt
}
