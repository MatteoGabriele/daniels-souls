import { isAwake } from './agent'
import { sounds } from './audio/sounds'
import { damageEnemy } from './combat'
import { TILE, WORLD_HEIGHT } from './constants'
import type { Attack } from './entities'
import { smashJunk } from './junkSmash'
import { floorY, liftSpot, type Point } from './level'
import { boxOf, isFloor, isSolid, overlaps, type Box } from './physics'
import type { SaveState } from './state'
import type { World } from './world'

export type JunkKind = 'monitor' | 'printer' | 'bottle'

interface JunkSpot {
  id: number
  kind: JunkKind
  x: number
  rise: number
  blocksLift?: boolean
}

export interface Junk extends Point {
  id: number
  kind: JunkKind
  width: number
  height: number
  blocksLift: boolean
  vx: number
  vy: number
  thrown: boolean
  joltAt: number
  age: number
}

const SIZES: Record<JunkKind, { width: number; height: number }> = {
  monitor: { width: 10, height: 9 },
  printer: { width: 14, height: 9 },
  bottle: { width: 8, height: 12 },
}

const THROW = { speed: 250, rise: 110, damage: 2, knockback: 160 }
const GRAVITY = 420

const SPOTS: JunkSpot[] = [
  { id: 0, kind: 'printer', x: 1012, rise: 0 },
  { id: 1, kind: 'bottle', x: 1026, rise: 0 },
  { id: 2, kind: 'monitor', x: 1748, rise: 0 },
  { id: 3, kind: 'monitor', x: 1749, rise: 9 },
  { id: 6, kind: 'printer', x: liftSpot.x - 9, rise: 0, blocksLift: true },
  { id: 7, kind: 'monitor', x: liftSpot.x - 7, rise: 9, blocksLift: true },
  { id: 8, kind: 'bottle', x: liftSpot.x + 8, rise: 0, blocksLift: true },
]

const floorUnder = (x: number) => floorY(Math.floor(x / TILE))

export function createJunk(save: SaveState): Junk[] {
  return SPOTS.map(({ id, kind, x, rise, blocksLift = false }) => ({
    id, kind, x, y: floorUnder(x) - rise, ...SIZES[kind], blocksLift, vx: 0, vy: 0, thrown: false, joltAt: -Infinity, age: 0,
  })).filter((junk) => !save.clearedJunk.includes(junk.id))
}

export const isLiftBlocked = (world: World) => world.junk.some((junk) => junk.blocksLift)

const boxAround = ({ x, y, width, height }: Junk): Box => ({ left: x - width / 2, top: y - height, right: x + width / 2, bottom: y })

export function strikeJunk(world: World, attack: Attack, hitbox: Box): void {
  if (attack.threwJunk) return
  const player = world.player
  const [nearest] = world.junk
    .filter((junk) => !junk.thrown && overlaps(hitbox, boxAround(junk)))
    .sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x))
  if (!nearest) return
  attack.threwJunk = true
  Object.assign(nearest, { thrown: true, vx: player.facing * THROW.speed, vy: -THROW.rise })
  world.save.clearedJunk.push(nearest.id)
  world.shake = Math.max(world.shake, 2)
  sounds.junkThrow()
}

export function updateJunk(world: World, dt: number): void {
  world.junk = world.junk.filter((junk) => {
    if (!junk.thrown) {
      settle(world, junk, dt)
      return true
    }
    fly(junk, dt)
    if (!hitsEnemy(world, junk) && !hitsLevel(world, junk)) return junk.y < WORLD_HEIGHT
    smashJunk(world, junk)
    return false
  })
}

function settle(world: World, junk: Junk, dt: number): void {
  const support = supportY(world, junk)
  junk.vy += GRAVITY * dt
  junk.y = Math.min(support, junk.y + junk.vy * dt)
  if (junk.y === support) junk.vy = 0
}

function supportY(world: World, junk: Junk): number {
  const tops = world.junk
    .filter((other) => other !== junk && !other.thrown && other.y > junk.y && Math.abs(other.x - junk.x) < (other.width + junk.width) / 2)
    .map((other) => other.y - other.height)
  return Math.min(floorUnder(junk.x), ...tops)
}

function fly(junk: Junk, dt: number): void {
  junk.age += dt
  junk.vy += GRAVITY * dt
  junk.x += junk.vx * dt
  junk.y += junk.vy * dt
}

function hitsEnemy(world: World, junk: Junk): boolean {
  const enemy = world.enemies.find((target) => !target.dead && isAwake(target) && overlaps(boxAround(junk), boxOf(target)))
  if (enemy) damageEnemy(world, enemy, THROW.damage, Math.sign(junk.vx), THROW.knockback)
  return enemy !== undefined
}

function hitsLevel(world: World, junk: Junk): boolean {
  const front = Math.floor((junk.x + (Math.sign(junk.vx) * junk.width) / 2) / TILE)
  if (isSolid(front, Math.floor((junk.y - junk.height / 2) / TILE), world.blocked)) return true
  return junk.vy > 0 && isFloor(Math.floor(junk.x / TILE), Math.floor(junk.y / TILE), world.blocked)
}
