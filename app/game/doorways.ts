import { sounds } from './audio/sounds'
import { BREAKABLES, isBroken, type BreakableId } from './breakables'
import { centerCamera } from './camera'
import { bringCat } from './cat'
import { floorY, type Point } from './level'
import { TILE } from './constants'
import type { World } from './world'

export type DoorKind = 'lift' | 'iron'

export interface Doorway extends Point {
  kind: DoorKind
  leadsTo: number
  behind: BreakableId | null
}

export interface Crossing {
  target: Point
  time: number
}

const REACH = 12
const DARK_TIME = 0.35
const ARRIVAL_SHIELD = 1.2

const doorAt = (col: number) => ({ x: col * TILE + 8, y: floorY(col) })

export const DOORWAYS: Doorway[] = [
  { x: BREAKABLES.lift.x, y: BREAKABLES.lift.y, kind: 'lift', leadsTo: 1, behind: 'lift' },
  { ...doorAt(258), kind: 'lift', leadsTo: 0, behind: null },
  { ...doorAt(141), kind: 'iron', leadsTo: 3, behind: null },
  { ...doorAt(294), kind: 'iron', leadsTo: 2, behind: null },
  { ...doorAt(163), kind: 'iron', leadsTo: 5, behind: null },
  { ...doorAt(331), kind: 'iron', leadsTo: 4, behind: null },
]

export const isCrossing = (world: World) => world.crossing !== null

export function nearbyDoorway(world: World): Doorway | undefined {
  const player = world.player
  if (!player.onGround) return undefined
  return DOORWAYS.find((door) => Math.abs(player.x - door.x) < REACH && Math.abs(player.y - door.y) < 2 && (door.behind === null || isBroken(world, door.behind)))
}

export function enterDoorway(world: World): void {
  const door = nearbyDoorway(world)
  const target = door && DOORWAYS[door.leadsTo]
  if (!target || world.player.healTime > 0) return
  world.crossing = { target, time: 0 }
  world.hud.prompt = ''
  Object.assign(world.player, { vx: 0, vy: 0, attack: null, dashTime: 0, trail: [] })
  sounds.ironDoor()
}

export function updateCrossing(world: World, dt: number): void {
  const crossing = world.crossing
  if (!crossing) return
  crossing.time += dt
  world.fade = Math.min(1, crossing.time / DARK_TIME)
  if (crossing.time < DARK_TIME) return
  const { x, y } = crossing.target
  Object.assign(world.player, { x, y, onGround: true, wasOnGround: true, safeSpot: { x, y }, invulnerable: ARRIVAL_SHIELD })
  world.crossing = null
  bringCat(world)
  centerCamera(world)
}
