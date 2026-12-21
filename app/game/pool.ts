import { sounds } from './audio/sounds'
import type { Player } from './entities'
import { poolFloats, WATER_Y, type FloatPath } from './level'
import type { World } from './world'

export interface PoolFloat extends FloatPath {
  x: number
  y: number
  dx: number
  dip: number
  ridden: boolean
}

const THICKNESS = 3
const BOB = 1
const DIP = 2
const DIP_SPEED = 5
const LANDING_SPEED = 60

export function createFloats(): PoolFloat[] {
  return poolFloats.map((path) => ({ ...path, x: path.center, y: WATER_Y - THICKNESS, dx: 0, dip: 0, ridden: false }))
}

export function updateFloats(world: World, dt: number): void {
  for (const float of world.floats) {
    const x = float.center + Math.sin(world.clock * float.speed + float.phase) * float.amplitude
    float.dx = x - float.x
    float.x = x
    float.dip += ((float.ridden ? 1 : 0) - float.dip) * Math.min(1, dt * DIP_SPEED)
    float.ridden = false
    float.y = WATER_Y - THICKNESS + Math.sin(world.clock * 2.2 + float.phase) * BOB + float.dip * DIP
  }
}

function standsOn(player: Player, float: PoolFloat, previousY: number): boolean {
  return Math.abs(player.x - float.x) < float.width / 2 + 2 && previousY <= float.y + 2 && player.y >= float.y - 0.5
}

export function rideFloats(world: World, previousY: number): void {
  const player = world.player
  if (player.vy < 0 || player.dead) return
  const float = world.floats.find((candidate) => standsOn(player, candidate, previousY))
  if (!float) return
  if (player.vy > LANDING_SPEED) sounds.floatSqueak()
  player.x += float.dx
  player.y = float.y
  player.vy = 0
  player.onGround = true
  float.ridden = true
}
