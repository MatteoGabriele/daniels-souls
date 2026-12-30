import { sounds } from './audio/sounds'
import { scatterDebris } from './breakables'
import { rackHatch } from './level'
import type { World } from './world'

const SHAKES = [0.5, 1]
const FALL_AT = 1.4
const CRAWL_AT = 2
const CRAWL_TIME = 1.1
const CRAWL_SPEED = 30
const STEP_RATE = 0.8
const LANDED = 10
const PANEL = ['#465062', '#7a8698', '#a0acbc']

export const isInsideRack = ({ rackExit }: World) => rackExit !== null && rackExit < CRAWL_AT

export const isClimbingOut = ({ rackExit }: World) => rackExit !== null && rackExit >= CRAWL_AT

export function panelTime({ rackExit, save }: World): number | null {
  if (!save.rackOpen) {
    return null
  }

  return rackExit === null ? LANDED : rackExit - FALL_AT
}

export function climbOut(world: World): void {
  world.rackExit = world.save.rackOpen ? CRAWL_AT : 0
  Object.assign(world.player, { facing: -1, vx: 0 })
}

export function updateRackExit(world: World, dt: number): void {
  const before = world.rackExit

  if (before === null) {
    return
  }

  const { player } = world
  const time = before + dt
  const passes = (at: number) => before < at && time >= at

  world.rackExit = time
  player.invulnerable = Math.max(player.invulnerable, 0.6)

  const isShaking = SHAKES.some(passes)

  if (isShaking) {
    bump(world)
  }

  if (passes(FALL_AT)) {
    dropPanel(world)
  }

  if (time < CRAWL_AT) {
    return
  }

  player.vx = -CRAWL_SPEED
  player.x -= CRAWL_SPEED * dt
  player.walkTime += dt * STEP_RATE

  if (time < CRAWL_AT + CRAWL_TIME) {
    return
  }

  world.rackExit = null
  Object.assign(player, { vx: 0, safeSpot: { x: player.x, y: player.y } })

  if (world.cat) {
    world.cat.x = rackHatch.x
  }
}

function bump(world: World): void {
  world.shake = Math.max(world.shake, 1.5)
  sounds.ventHit()
}

function dropPanel(world: World): void {
  world.save.rackOpen = true
  world.shake = Math.max(world.shake, 2)
  sounds.ventBreak()
  scatterDebris(world, rackHatch, PANEL)
}
