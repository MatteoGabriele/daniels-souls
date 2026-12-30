import { clamp, randomBetween } from '#engine/math'
import { defineState } from '#engine/features'
import { BOOT_TIME } from './agent'
import { drawPassersby } from './art/passersby'
import { sounds } from './audio/sounds'
import { TILE } from './constants'
import { createAgent, type Enemy } from './entities'
import type { GameFeature } from './feature'
import { hqEntrance, matteoBush, YARD_END } from './level'
import { isMeetingMatteo } from './matteo'
import type { SaveState } from './state'
import type { World } from './world'

type Role = 'stroll' | 'gate' | 'door' | 'lobby'

export interface Passerby {
  look: number
  role: Role
  x: number
  facing: number
  speed: number
  pause: number
  nextPause: number
  away: number
  walkTime: number
  glitch: number
  agent: Enemy | null
}

export const PATH = { left: YARD_END - TILE, right: hqEntrance.x }
const LOBBY_X = hqEntrance.x + 172
const STAGE = { split: matteoBush.x + 92, left: matteoBush.x - 8 }
const LEFT_LIMIT = 2

const START = [
  { x: 720, facing: 1, speed: 24 },
  { x: 850, facing: -1, speed: 28 },
  { x: 1090, facing: -1, speed: 21 },
  { x: 1300, facing: -1, speed: 25 },
]

const SETTLED: { x: number; role: Role }[] = [
  { x: 860, role: 'stroll' },
  { x: 740, role: 'stroll' },
  { x: LOBBY_X, role: 'lobby' },
]

const HURRY = 60
const PAUSE = { min: 1.5, max: 4 }
const WALK = { min: 5, max: 12 }
const AWAY = { min: 3, max: 9 }
const SIGHT = { range: 84, height: 40 }
const GLITCH_TIME = 0.4

const between = ({ min, max }: { min: number; max: number }) => randomBetween(min, max)

function createPeople(): Passerby[] {
  const people: Passerby[] = START.map((start, look) => ({
    ...start,
    look,
    role: 'stroll',
    pause: 0,
    nextPause: between(WALK),
    away: 0,
    walkTime: 0,
    glitch: 0,
    agent: null,
  }))

  return people
}

function createPassersby(save: SaveState): Passerby[] {
  if (save.unmaskedAgent) {
    return []
  }

  const walkers = createPeople()

  if (save.hasScanner) {
    const people = SETTLED.flatMap((spot, i) =>
      walkers.slice(i, i + 1).map((person) => ({ ...person, ...spot })),
    )

    return people
  }

  return walkers
}

const crowd = defineState(({ save }: World) => createPassersby(save))

export const peopleOf = crowd.of

export const passersbyFeature: GameFeature = {
  name: 'passersby',
  reset: crowd.reset,
  update: { scene: updatePassersby },
  draw: { street: (ctx, world, view) => drawPassersby(ctx, world, view.x) },
}

export const isStanding = ({ role, x, pause }: Passerby) => {
  if (role === 'lobby') {
    return x >= LOBBY_X
  }

  return role === 'stroll' && pause > 0
}

function updatePassersby(world: World, dt: number): void {
  const walkers = peopleOf(world)

  if (isMeetingMatteo(world)) {
    clearStage(walkers)
  }

  for (const person of walkers) {
    if (person.glitch > 0) {
      turn(world, person, dt)
    } else if (seesDaniel(world, person)) {
      person.glitch = dt
    } else if (person.role === 'stroll') {
      const goal = world.save.hasScanner ? STAGE.left : PATH.right

      stroll(person, goal, dt)
    } else {
      leave(person, dt)
    }
  }

  const remaining = walkers.filter((person) => !hasLeft(person) && !hasTurned(person))

  crowd.set(world, remaining)
}

function clearStage(people: Passerby[]): void {
  let staying = people.filter(({ role, x }) => role === 'stroll' && x < STAGE.split).length

  for (const person of people) {
    if (person.role !== 'stroll') {
      continue
    }

    if (person.x >= STAGE.split) {
      const hasLobbyVisitor = people.some(({ role }) => role === 'lobby')

      person.role = hasLobbyVisitor ? 'door' : 'lobby'
    } else if (staying > LEFT_LIMIT) {
      person.role = 'gate'
      staying--
    }
  }
}

const hasLeft = ({ role, x }: Passerby) =>
  (role === 'gate' && x <= PATH.left) || (role === 'door' && x >= PATH.right)

const hasTurned = ({ agent }: Passerby) => agent !== null && agent.state !== 'rise'

function seesDaniel({ save, player }: World, person: Passerby): boolean {
  if (!save.unmaskedAgent || person.away > 0 || (person.role !== 'stroll' && !isStanding(person))) {
    return false
  }

  return (
    Math.abs(player.x - person.x) < SIGHT.range && Math.abs(player.y - hqEntrance.y) < SIGHT.height
  )
}

function turn(world: World, person: Passerby, dt: number): void {
  person.glitch += dt
  person.facing = Math.sign(world.player.x - person.x) || person.facing

  if (person.agent || person.glitch < GLITCH_TIME) {
    return
  }

  const agent = createAgent(
    { col: Math.floor(person.x / TILE), model: 'autocompleter' },
    world.save.cycle,
  )

  Object.assign(agent, {
    x: person.x,
    facing: person.facing,
    state: 'rise',
    timer: BOOT_TIME,
    lastSeenX: world.player.x,
    post: { x: person.x, y: agent.y },
  })

  person.agent = agent
  world.enemies.push(agent)
  sounds.agentBoot()
}

function leave(person: Passerby, dt: number): void {
  if (isStanding(person)) {
    return
  }

  person.away = 0
  person.facing = person.role === 'gate' ? -1 : 1
  step(person, HURRY, dt)
}

function step(person: Passerby, speed: number, dt: number): void {
  person.walkTime += (dt * speed) / person.speed
  person.x += person.facing * speed * dt
}

function stroll(person: Passerby, right: number, dt: number): void {
  if (person.away > 0) {
    person.away = Math.max(0, person.away - dt)

    return
  }

  if (isPausing(person, dt)) {
    return
  }

  if (person.x > right && person.facing > 0 && right < PATH.right) {
    person.facing = -1
  }

  step(person, person.speed, dt)

  if (person.x > PATH.left && person.x < PATH.right) {
    return
  }

  Object.assign(person, {
    x: clamp(person.x, PATH.left, PATH.right),
    facing: -person.facing,
    away: between(AWAY),
  })
}

function isPausing(person: Passerby, dt: number): boolean {
  person.pause -= dt

  if (person.pause > 0) {
    return true
  }

  person.nextPause -= dt

  if (person.nextPause > 0) {
    return false
  }

  Object.assign(person, { pause: between(PAUSE), nextPause: between(WALK) })

  return true
}
