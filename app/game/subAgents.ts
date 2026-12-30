import type { Box } from '#engine/math'
import { boxOf, overlaps } from '#engine/physics'
import { sounds } from './audio/sounds'
import { hurtPlayer } from './combat'
import { TILE } from './constants'
import type { Enemy } from './entities'
import { isFloor, isSolid } from './physics'
import { burst, type World } from './world'

export interface SubAgent {
  x: number
  y: number
  facing: number
  time: number
  launchAt: number
  distance: number
  conductor: Enemy | null
}

export const FORM_TIME = 0.4
const BEAT = 0.5
const SPACING = 27
const FIRST_AHEAD = 14
const RUN_SPEED = 185
const RUN_LENGTH = 190
const BODY = { half: 5, height: 19 }
const VIOLET = ['#c8a0ff', '#8a5ae8', '#f0e4ff']

const isConducting = ({ dead, state }: Enemy) =>
  !dead && (state === 'windup' || state === 'charge' || state === 'recover')

const bodyBox = ({ x, y }: SubAgent): Box => ({
  left: x - BODY.half,
  top: y - BODY.height,
  right: x + BODY.half,
  bottom: y,
})

export function summonSubAgents(world: World, conductor: Enemy, windup: number): void {
  const count = conductor.health <= conductor.maxHealth / 2 ? 3 : 2

  for (let i = 0; i < count; i++) {
    const x = conductor.x + conductor.facing * (FIRST_AHEAD - i * SPACING)

    world.subAgents.push({
      x,
      y: conductor.y,
      facing: conductor.facing,
      time: 0,
      launchAt: windup + i * BEAT,
      distance: 0,
      conductor,
    })
  }
}

export function updateSubAgents(world: World, dt: number): void {
  world.subAgents = world.subAgents.filter((agent) => {
    agent.time += dt

    if (agent.conductor && !isConducting(agent.conductor)) {
      return shatter(world, agent)
    }

    if (agent.time < agent.launchAt) {
      return true
    }

    if (agent.conductor) {
      sounds.agentZap()
    }

    agent.conductor = null

    return run(world, agent, dt)
  })
}

function run(world: World, agent: SubAgent, dt: number): boolean {
  agent.x += agent.facing * RUN_SPEED * dt
  agent.distance += RUN_SPEED * dt

  const col = Math.floor((agent.x + agent.facing * BODY.half) / TILE)
  const row = Math.floor(agent.y / TILE)

  if (
    agent.distance > RUN_LENGTH ||
    isSolid(col, row - 1, world.blocked) ||
    !isFloor(col, row, world.blocked)
  ) {
    return shatter(world, agent)
  }

  if (world.player.dashTime > 0 || !overlaps(bodyBox(agent), boxOf(world.player))) {
    return true
  }

  hurtPlayer(world, agent.x)

  return shatter(world, agent)
}

function shatter(world: World, { x, y }: SubAgent): false {
  for (const color of VIOLET) {
    burst(world, x, y - BODY.height / 2, color, 6, 70, 60)
  }

  return false
}

export function strikeSubAgents(world: World, hitbox: Box): void {
  world.subAgents = world.subAgents.filter((agent) => {
    if (agent.time < FORM_TIME || !overlaps(hitbox, bodyBox(agent))) {
      return true
    }

    sounds.hit()

    return shatter(world, agent)
  })
}
