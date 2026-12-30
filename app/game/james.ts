import { sounds } from './audio/sounds'
import { TILE } from './constants'
import { areaAt, jamesSpot, SERVICE, type Point } from './level'
import {
  CAT_TALK,
  GREETING,
  IS_EVEN,
  JAMES,
  NOTHING_LEFT,
  ONE_MOMENT,
  SMALL_TALK,
} from './jamesLines'
import {
  createFindTrick,
  createTrick,
  isJamesTrick,
  updateTrick,
  type JamesTrick,
} from './jamesTrick'
import { isShowingHome, updateReveal } from './jamesReveal'
import { startMonologue, type Line } from './monologue'
import type { World } from './world'
import { viewport } from './viewport'

export interface James {
  work: number
  clock: number
  cargo: 'package' | 'isEven' | 'none'
  trick: JamesTrick | null
  nextTalk: Talk | null
  reveal: number | null
}

interface Talk {
  lines: Line[]
  onDone: (() => void) | null
  wait: number
}

export const JAMES_WORK = {
  rate: 8,
  frames: 56,
  hold: 21,
  rise: 1.5,
  squeezes: [1.9, 2.8, 3.7],
  squeezeTime: 0.7,
  send: 4.7,
  gone: 5.6,
}

const WORK_TIME = JAMES_WORK.frames / JAMES_WORK.rate

const GREETING_X = jamesSpot.x - 238
const TALK = { from: jamesSpot.x - 154, to: jamesSpot.x - 30 }

const SHOT_END = {
  talk: jamesSpot.x + 27,
  reveal: jamesSpot.x + 139,
  home: (SERVICE.right + 1) * TILE,
}

const HEARING_RANGE = 260
const CAMERA_NEAR = 12
const NOTICE_TIME = 0.9
const GREETING_DELAY = 0.8

export const jamesTalkSpot: Point = { x: jamesSpot.x - 86, y: jamesSpot.y }

export const createJames = (): James => ({
  work: 0,
  clock: 0,
  cargo: 'package',
  trick: null,
  nextTalk: null,
  reveal: null,
})

export const workFrame = (james: James) =>
  Math.floor(james.work * JAMES_WORK.rate) % JAMES_WORK.frames

export const isHoldingStill = (james: James) => workFrame(james) === JAMES_WORK.hold

export const isHandsFree = ({ trick }: James) => trick !== null && trick.goneFor !== null

export const isJamesListening = ({ monologue, james }: World) => {
  return (
    james.nextTalk !== null ||
    (monologue !== null && monologue.lines.some(({ speaker }) => speaker === JAMES))
  )
}

function shotX(world: World): number {
  if (isShowingHome(world)) {
    return SHOT_END.home - viewport.width
  }

  const shotEnd = world.james.reveal === null ? SHOT_END.talk : SHOT_END.reveal

  return shotEnd - viewport.width
}

const isCameraOnJames = (world: World) => Math.abs(world.cameraX - shotX(world)) < CAMERA_NEAR

export function isJamesTalking({ monologue }: World): boolean {
  const line = monologue?.lines[monologue.page]

  return line?.speaker === JAMES && monologue !== null && monologue.shown < line.text.length
}

export function isNearJames(world: World): boolean {
  const { player, save } = world

  if (!save.metJames || save.speedrun || !player.onGround || areaAt(player.x) !== 'service') {
    return false
  }

  return player.x > TALK.from && player.x < TALK.to
}

export const jamesShot = (world: World) => {
  if (isJamesListening(world) || isJamesTrick(world)) {
    return shotX(world)
  }

  return null
}

export function askJames(world: World): void {
  const { save } = world
  const lines = SMALL_TALK[save.jamesTalks - 1]

  if (save.jamesTalks === 0) {
    showIsEven(world)
  } else if (lines) {
    talk(world, lines, () => {
      save.jamesTalks++
      noticeCat(world)
    })
  } else {
    talk(world, NOTHING_LEFT, () => noticeCat(world))
  }
}

function showIsEven(world: World): void {
  const { james } = world

  const finishTalk = () => {
    world.save.jamesTalks = 1
  }

  const showIt = () => talk(world, IS_EVEN, finishTalk)

  const isPackageWhole = james.cargo === 'package' && james.work < (JAMES_WORK.squeezes[0] ?? 0)

  if (isHandsFree(james)) {
    james.cargo = 'none'
  }

  james.trick = createFindTrick()

  if (!isPackageWhole) {
    talk(world, ONE_MOMENT, showIt)

    return
  }

  findIsEven(james)
  showIt()
}

function findIsEven(james: James): void {
  james.cargo = 'isEven'

  if (james.trick) {
    james.trick.isFinding = false
  }
}

export function updateJames(world: World, dt: number): void {
  const { player, save } = world

  if (areaAt(player.x) !== 'service') {
    return
  }

  if (isCameraOnJames(world) && !isStillFinding(world.james)) {
    startNextTalk(world, dt)
  }

  work(world, dt)
  updateReveal(world, dt)

  if (
    save.speedrun ||
    world.monologue ||
    isJamesListening(world) ||
    isJamesTrick(world) ||
    !player.onGround
  ) {
    return
  }

  if (!save.metJames && player.x >= GREETING_X) {
    greet(world)
  }
}

const isStillFinding = ({ trick, nextTalk }: James) =>
  trick !== null && !trick.isReady && nextTalk?.lines === IS_EVEN

function noticeCat(world: World): void {
  const { cat, save } = world
  const isCatHere = cat !== null && areaAt(cat.x) === 'service'

  if (isCatHere && !save.liftOpen && save.jamesTalks > SMALL_TALK.length) {
    showLift(world)
  }
}

function greet(world: World): void {
  world.save.metJames = true
  talk(world, GREETING, null, GREETING_DELAY)
}

function showLift(world: World): void {
  const { james, save } = world

  if (isHandsFree(james)) {
    james.cargo = 'none'
  }

  james.trick = createTrick()

  talk(
    world,
    CAT_TALK,
    () => {
      save.liftOpen = true
    },
    NOTICE_TIME,
  )
}

function talk(world: World, lines: Line[], onDone: (() => void) | null = null, wait = 0): void {
  Object.assign(world.player, { vx: 0, dashTime: 0, trail: [], facing: 1 })
  world.james.nextTalk = { lines, onDone, wait }
}

function startNextTalk(world: World, dt: number): void {
  const { nextTalk } = world.james

  if (!nextTalk || (nextTalk.wait -= dt) > 0) {
    return
  }

  world.james.nextTalk = null
  startMonologue(world, nextTalk.lines, nextTalk.onDone, true)
}

function work(world: World, dt: number): void {
  const { james } = world

  james.clock += dt

  if (james.reveal !== null) {
    return
  }

  const step = (time: number) => advance(world, time)

  if (!james.trick) {
    step(dt)
  } else if (!james.trick.isReady || !isJamesListening(world)) {
    updateTrick(james, james.trick, dt, step)
  }
}

export function startReveal(james: James): void {
  Object.assign(james, { trick: null, cargo: 'none', work: 0, reveal: 0 })
}

function stepWork(james: James, dt: number): void {
  const next = james.work + dt

  if (next >= WORK_TIME) {
    startOver(james)
  }

  james.work = next % WORK_TIME
}

function startOver(james: James): void {
  if (isHandsFree(james)) {
    james.trick = null
  }

  if (james.trick?.isFinding) {
    findIsEven(james)
  } else {
    james.cargo = 'package'
  }
}

function advance({ james, player }: World, dt: number): void {
  const before = james.work

  stepWork(james, dt)

  const passed = (mark: number) => before < mark && james.work >= mark
  const volume = Math.max(0, 1 - Math.abs(player.x - jamesSpot.x) / HEARING_RANGE)

  if (volume === 0) {
    return
  }

  const isSqueezing = JAMES_WORK.squeezes.some((start) =>
    passed(start + JAMES_WORK.squeezeTime / 2),
  )

  if (isSqueezing) {
    sounds.packagePeel(volume)
  }

  if (passed(JAMES_WORK.send)) {
    sounds.tubeSuck(volume)
  }
}
