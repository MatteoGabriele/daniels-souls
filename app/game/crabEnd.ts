import { sounds } from './audio/sounds'
import { crabOf } from './crabTank'
import { TILE } from './constants'
import type { Enemy } from './entities'
import { createFlood, moveCrest, pourWater, stepFlood, type Flood } from './flood'
import { LOFT, LOFT_X, loftHatch, type Point } from './level'
import { stopDaniel } from './matteoSneak'
import { flyShoe, isShoeDown, throwShoe, type FlyingShoe } from './shoeRide'
import { stepBody } from './physics'
import { releaseSouls } from './soulSmoke'
import type { World } from './world'

export interface CrabEnd {
  time: number
  body: Point
  flood: Flood
  shoe: FlyingShoe | null
  landedAt: number | null
}

export const SHELL_AT = 0.55
export const COLLAPSE_AT = 1.75
const LOOK_TIME = 2
const DRY_TIME = 8
const SHOE_GAP = 34
const CLOSE = 75
const HATCH_HALF = 20
const WALL_ROOM = 16
const SPRAY = ['#e8ffff', '#9ae8f0', '#4ab8cc', '#2c8ca4']
const DRIP_RATE = 30

const isOver = ({ time, landedAt }: CrabEnd) => landedAt !== null && time > landedAt + LOOK_TIME

export const isCrabEnding = ({ save, tankGlass: { end } }: World) =>
  end !== null && !save.speedrun && !isOver(end)

export function startCrabEnd(world: World, crab: Enemy): void {
  const { player, save, tankGlass } = world

  tankGlass.end = {
    time: 0,
    body: { x: crab.x, y: loftHatch.y },
    flood: createFlood(),
    shoe: null,
    landedAt: null,
  }

  Object.assign(crab, {
    state: 'burst',
    health: 0,
    vx: 0,
    vy: Math.max(0, crab.vy),
    animTime: 0,
    smash: undefined,
    toss: undefined,
    sprint: undefined,
  })

  if (save.speedrun) {
    return
  }

  stopDaniel(world)
  player.facing = Math.sign(crab.x - player.x) || player.facing
}

export function updateCrabEnd(world: World, dt: number): void {
  const { end } = world.tankGlass

  if (!end || (end.landedAt !== null && end.time > end.landedAt + DRY_TIME)) {
    return
  }

  const before = end.time

  end.time += dt

  const passes = (at: number) => before < at && end.time >= at
  const crab = crabOf(world)

  if (crab) {
    crab.animTime = end.time
    stepBody(crab, dt, world.blocked)
    end.body.x = crab.x
  }

  if (passes(SHELL_AT)) {
    loseShell(world, end)
  }

  if (end.time > SHELL_AT && end.time < COLLAPSE_AT && Math.random() < DRIP_RATE * dt) {
    spray(world, end.body, { count: 1, speed: 12, width: 90, height: 30 })
  }

  if (crab && passes(COLLAPSE_AT)) {
    collapse(world, crab, end)
  }

  if (end.shoe) {
    rideShoe(world, end, end.shoe, dt)
  }

  stepFlood(end.flood, dt)
}

interface Spray {
  count: number
  speed: number
  width: number
  height: number
}

function spray(world: World, { x, y }: Point, { count, speed, width, height }: Spray): void {
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI * Math.random()
    const velocity = speed * (0.35 + Math.random() * 0.75)

    world.particles.push({
      x: x + (Math.random() - 0.5) * width,
      y: y - 4 - Math.random() * height,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity,
      life: 0.5 + Math.random() * 0.6,
      color: SPRAY[i % SPRAY.length] ?? '#ffffff',
      gravity: 460,
      floor: 'ground',
      size: 1 + (i % 3),
    })
  }
}

function loseShell(world: World, { body }: CrabEnd): void {
  spray(world, body, { count: 50, speed: 170, width: 60, height: 40 })
  world.shake = Math.max(world.shake, 7)
  sounds.crabShell()
}

function collapse(world: World, crab: Enemy, end: CrabEnd): void {
  crab.dead = true
  world.enemies = world.enemies.filter((enemy) => enemy !== crab)
  releaseSouls(world, crab)
  spray(world, end.body, { count: 120, speed: 230, width: 70, height: 10 })
  pourWater(end.flood, end.body.x, 24, 34)

  const side = Math.sign(world.player.x - end.body.x) || 1

  end.shoe = throwShoe(
    { x: end.body.x + side * 28, y: end.body.y - 26 },
    shoeTarget(world, end.body.x, side),
    end.body.x,
  )

  world.shake = Math.max(world.shake, 8)
  sounds.crabBurst()
}

function shoeTarget({ player }: World, crabX: number, side: number): number {
  const isClose = Math.abs(player.x - crabX) < CLOSE
  const shoeSide = isClose ? side : -side
  const wanted = player.x + shoeSide * SHOE_GAP
  const isInRoom = wanted > LOFT_X + WALL_ROOM && wanted < LOFT.right * TILE - WALL_ROOM
  const x = isInRoom ? wanted : 2 * player.x - wanted

  if (Math.abs(x - loftHatch.x) < HATCH_HALF) {
    return loftHatch.x + HATCH_HALF
  }

  return x
}

function rideShoe(world: World, end: CrabEnd, shoe: FlyingShoe, dt: number): void {
  const wasFlying = shoe.ride === null

  flyShoe(shoe, end.flood, dt)

  if (wasFlying && shoe.ride !== null) {
    spray(world, { x: shoe.x, y: loftHatch.y }, { count: 16, speed: 90, width: 12, height: 2 })
    pourWater(end.flood, shoe.x, 3, 8)
    sounds.floodWave(shoe.seconds)
  }

  moveCrest(end.flood, shoe)

  if (end.landedAt !== null || !isShoeDown(shoe)) {
    return
  }

  end.landedAt = end.time

  if (!world.save.speedrun) {
    world.player.facing = Math.sign(shoe.x - world.player.x) || 1
  }

  spray(world, { x: shoe.x, y: loftHatch.y }, { count: 14, speed: 80, width: 10, height: 2 })
  sounds.shoeLands()
}
