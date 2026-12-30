import { smoothStep } from '#engine/math'
import { sounds } from './audio/sounds'
import { isPullingCord, pullCord } from './cordPull'
import { areaAt, denVent, pineappleSpot } from './level'
import { startMonologue, type Line } from './monologue'
import {
  APPROVAL,
  ARRIVAL,
  CORD_REMINDER,
  DEAD_END,
  DISBELIEF,
  MEETING,
  PINEAPPLE,
  ROUTE_REMINDER,
} from './pineappleLines'
import type { SaveState } from './state'
import type { World } from './world'

type Stage = 'quiet' | 'searching' | 'rustling' | 'turning' | 'met'

export interface Party {
  stage: Stage
  time: number
}

const ENTRANCE_X = denVent.x + 268
const DEAD_END_X = denVent.x + 82
const TALK_RANGE = 30
const RUSTLES = [0.5, 1.15, 1.5]
const RUSTLE_TIME = 0.8
const NOTICE_AT = 1.4
const RUSTLING_TIME = 2.7
const TURN_TIME = 1.5
const TURN_PAUSE = 0.8
const APPROVAL_AT = 2.4

export const createParty = (save: SaveState): Party => ({
  stage: save.metPineapple ? 'met' : 'quiet',
  time: 0,
})

const isRevealing = ({ party }: World) => party.stage === 'rustling' || party.stage === 'turning'

export const isPartyScene = (world: World) => isRevealing(world) || isPullingCord(world)

export function isPineappleTalking({ monologue }: World): boolean {
  const line = monologue?.lines[monologue.page]

  return line?.speaker === PINEAPPLE && monologue !== null && monologue.shown < line.text.length
}

export function pineappleTurn({ party }: World): number {
  if (party.stage === 'met') {
    return 1
  }

  if (party.stage !== 'turning') {
    return 0
  }

  return smoothStep(party.time / TURN_TIME)
}

export const isRustling = ({ party }: World) => {
  return (
    party.stage === 'rustling' &&
    RUSTLES.some((at) => party.time >= at && party.time < at + RUSTLE_TIME)
  )
}

export const isNearPineapple = ({ party, player }: World) => {
  return (
    party.stage === 'met' &&
    player.onGround &&
    Math.abs(player.x - pineappleSpot.x) < TALK_RANGE &&
    Math.abs(player.y - pineappleSpot.y) < 4
  )
}

export function askPineapple(world: World): void {
  world.player.facing = Math.sign(pineappleSpot.x - world.player.x) || world.player.facing

  const reminder = world.save.veilDown ? ROUTE_REMINDER : CORD_REMINDER

  talk(world, reminder)
}

export function updateParty(world: World, dt: number): void {
  const { party, player } = world

  if (world.monologue || world.save.speedrun || areaAt(player.x) !== 'archive') {
    return
  }

  const before = party.time

  party.time += dt

  if (party.stage === 'quiet' && player.onGround && player.x < ENTRANCE_X) {
    talk(world, ARRIVAL, 'searching')
  } else if (party.stage === 'searching' && player.onGround && player.x < DEAD_END_X) {
    talk(world, DEAD_END, 'rustling')
  } else if (party.stage === 'rustling') {
    updateRustling(world, before)
  } else if (party.stage === 'turning' && party.time > TURN_TIME + TURN_PAUSE) {
    meet(world)
  }
}

export function updateApproval(world: World, before: number): void {
  if (
    before < APPROVAL_AT &&
    before > 0 &&
    world.veilTime >= APPROVAL_AT &&
    areaAt(world.player.x) === 'archive' &&
    world.player.onGround
  ) {
    talk(world, APPROVAL)
  }
}

function updateRustling(world: World, before: number): void {
  const { party, player } = world

  const isCostumeMoving = RUSTLES.some((at) => before < at && party.time >= at)

  if (isCostumeMoving) {
    sounds.costumeRustle()
  }

  if (party.time > NOTICE_AT) {
    player.facing = Math.sign(pineappleSpot.x - player.x) || player.facing
  }

  if (party.time > RUSTLING_TIME) {
    talk(world, DISBELIEF, 'turning')
  }
}

function meet(world: World): void {
  enter(world.party, 'met')

  startMonologue(world, MEETING, () => {
    world.save.metPineapple = true
    pullCord(world)
  })
}

function enter(party: Party, stage: Stage): void {
  Object.assign(party, { stage, time: 0 })
}

function talk(world: World, lines: Line[], next?: Stage): void {
  Object.assign(world.player, { vx: 0, dashTime: 0, trail: [] })

  startMonologue(world, lines, () => {
    if (next) {
      enter(world.party, next)
    }
  })
}
