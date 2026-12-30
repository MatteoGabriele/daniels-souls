import { sounds } from './audio/sounds'
import type { Player } from './entities'
import { LAVA_Y, lavaSlabs, type SlabPath } from './level'
import type { World } from './world'

export interface LavaSlab extends SlabPath {
  x: number
  y: number
  dx: number
  dip: number
  load: number
  sunk: number
  ridden: boolean
}

const THICKNESS = 3
const BOB = 1
const DIP = 2
const DIP_SPEED = 5
const LANDING_SPEED = 60
const SINK_DELAY = 0.9
const SINK_SPEED = 1.6
const MAX_SINK = 6
const RELIEF_SPEED = 1.5

export function createSlabs(): LavaSlab[] {
  const slabs = lavaSlabs.map((path) => ({
    ...path,
    x: path.center,
    y: LAVA_Y - THICKNESS,
    dx: 0,
    dip: 0,
    load: 0,
    sunk: 0,
    ridden: false,
  }))

  return slabs
}

export function updateSlabs(world: World, dt: number): void {
  for (const slab of world.slabs) {
    const x = slab.center + Math.sin(world.clock * slab.speed + slab.phase) * slab.amplitude

    slab.dx = x - slab.x
    slab.x = x

    const targetDip = slab.ridden ? 1 : 0

    slab.dip += (targetDip - slab.dip) * Math.min(1, dt * DIP_SPEED)

    if (slab.ridden) {
      slab.load += dt
    } else {
      slab.load = Math.max(0, slab.load - dt * RELIEF_SPEED)
    }

    slab.sunk = Math.min(MAX_SINK, Math.max(0, slab.load - SINK_DELAY) * SINK_SPEED)
    slab.ridden = false

    slab.y =
      LAVA_Y -
      THICKNESS +
      Math.sin(world.clock * 1.6 + slab.phase) * BOB +
      slab.dip * DIP +
      slab.sunk
  }
}

function standsOn(player: Player, slab: LavaSlab, previousY: number): boolean {
  return (
    Math.abs(player.x - slab.x) < slab.width / 2 + 2 &&
    previousY <= slab.y + 2 &&
    player.y >= slab.y - 0.5
  )
}

export function rideSlabs(world: World, previousY: number): void {
  const player = world.player

  if (player.vy < 0 || player.dead) {
    return
  }

  const slab = world.slabs.find((candidate) => standsOn(player, candidate, previousY))

  if (!slab) {
    return
  }

  if (player.vy > LANDING_SPEED) {
    sounds.slabLand()
  }

  player.x += slab.dx
  player.y = slab.y
  player.vy = 0
  player.onGround = true
  slab.ridden = true
}
