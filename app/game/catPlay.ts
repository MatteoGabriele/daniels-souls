import { randomBetween } from '#engine/math'
import { sounds } from './audio/sounds'
import type { Cat } from './cat'
import { findSoul } from './catFetch'
import { pawDust } from './catFx'
import { gaitOf, isBigCat } from './catGait'
import { findPrey } from './catHunt'
import { isPlayable, type Toy } from './catToys'
import type { Point } from './level'
import { burst, type World } from './world'

interface Routine {
  cycle: number
  rounds: number
  hits: number[]
  lookFrom: number
}

export interface Play {
  toy: Toy
  time: number
  isBelow: boolean
}

const PAWING: Routine = { cycle: 2.5, rounds: 2, hits: [0.35, 0.6, 0.85, 1.35, 1.6], lookFrom: 1.9 }
const BUTTING: Routine = { cycle: 1.9, rounds: 3, hits: [0.6], lookFrom: 1.35 }
const REACHING: Routine = { cycle: 1.7, rounds: 2, hits: [0.4, 1], lookFrom: 1.5 }
const ROARING: Routine = { cycle: 2.6, rounds: 1, hits: [0.5, 0.65, 0.8, 0.95, 1.1], lookFrom: 1.8 }

const PAW_TIME = 0.12
const BUTT_TIME = 0.95
const ROAR_TIME = 0.8
const REST = { min: 8, max: 14 }
const SHORT_REST = 2
const HOP_SPEED = 170
const STARTLE = { x: 80, y: 190 }

const routineOf = (big: boolean, isBelow: boolean) => {
  if (big) {
    return isBelow ? ROARING : BUTTING
  }

  if (isBelow) {
    return REACHING
  }

  return PAWING
}

export function playSpot(world: World, cat: Cat, toy: Toy): Point {
  const side = Math.sign(cat.x - toy.x) || -1

  return { x: toy.x + side * (toy.width / 2 + gaitOf(world).toyReach), y: toy.y }
}

export function startPlay(cat: Cat, toy: Toy, isBelow: boolean): void {
  Object.assign(cat, {
    mode: 'play',
    play: { toy, time: 0, isBelow },
    vx: 0,
    toyTime: 0,
    facing: Math.sign(toy.x - cat.x) || cat.facing,
  })
}

export function updatePlay(world: World, cat: Cat, dt: number): void {
  const play = cat.play

  if (!play || !isPlayable(world, play.toy) || findPrey(world, cat) || findSoul(world, cat)) {
    stopPlay(cat, SHORT_REST)

    return
  }

  if (!play.toy.isIntact(world)) {
    startle(world, cat, play.toy)

    return
  }

  const big = isBigCat(world)
  const routine = routineOf(big, play.isBelow)
  const before = play.time

  play.time += dt

  if (play.time >= routine.cycle * routine.rounds) {
    stopPlay(cat, randomBetween(REST.min, REST.max))

    return
  }

  cat.vx = 0

  const looksBack = play.time % routine.cycle > routine.lookFrom
  const target = looksBack ? world.player : play.toy

  if (cat.onGround) {
    cat.facing = Math.sign(target.x - cat.x) || cat.facing
  }

  const passes = (at: number) => crossesInCycle(before, play.time, at, routine.cycle)

  const isHitting = routine.hits.some(passes)

  if (isHitting) {
    hit(world, cat, play, big)
  }

  if (passes(routine.lookFrom) && play.time < routine.cycle) {
    call(big)
  }

  if (big && play.isBelow && passes(routine.hits[0] ?? 0)) {
    sounds.battleGrowl()
  }
}

const crossesInCycle = (before: number, after: number, at: number, cycle: number) =>
  Math.floor((before - at) / cycle) < Math.floor((after - at) / cycle)

function call(big: boolean): void {
  if (!big) {
    sounds.catMeow()
  }
}

function hit(world: World, cat: Cat, play: Play, big: boolean): void {
  const { toy, isBelow } = play

  if (isBelow && !big) {
    if (!cat.onGround) {
      return
    }

    Object.assign(cat, { vy: -HOP_SPEED, onGround: false })
    sounds.catHop()

    return
  }

  toy.shaken.joltAt = world.clock

  if (isBelow) {
    return
  }

  if (!big) {
    sounds.pawTap(toy.ring)

    return
  }

  world.shake = Math.max(world.shake, 1.5)
  sounds.headButt(toy.ring)
  pawDust(world, toy.x, toy.y)
  burst(world, (toy.x + cat.x) / 2, toy.y - Math.min(toy.height, 14) / 2, '#c8ccd4', 3, 40, 220)
}

function startle(world: World, cat: Cat, toy: Toy): void {
  stopPlay(cat, SHORT_REST)

  if (isBigCat(world)) {
    return
  }

  const away = Math.sign(cat.x - toy.x) || -cat.facing

  Object.assign(cat, {
    mode: 'leap',
    then: 'follow',
    leapVx: away * STARTLE.x,
    vx: away * STARTLE.x,
    vy: -STARTLE.y,
    onGround: false,
  })

  sounds.catHop()
}

function stopPlay(cat: Cat, rest: number): void {
  Object.assign(cat, { mode: 'follow', play: null, playRest: rest, toyTime: 0 })
}

export function isPawing({ play }: Cat): boolean {
  if (!play || play.isBelow) {
    return false
  }

  const time = play.time % PAWING.cycle

  return PAWING.hits.some((at) => time >= at && time < at + PAW_TIME)
}

export function isPlayLooking({ play }: Cat, big: boolean): boolean {
  if (!play) {
    return false
  }

  const routine = routineOf(big, play.isBelow)

  return play.time % routine.cycle > routine.lookFrom
}

export function buttProgress({ play }: Cat): number | null {
  if (!play || play.isBelow) {
    return null
  }

  const time = play.time % BUTTING.cycle

  return time < BUTT_TIME ? time / BUTT_TIME : null
}

export function isRoaringAtToy({ play }: Cat): boolean {
  const start = ROARING.hits[0] ?? 0

  return play !== null && play.isBelow && play.time > start && play.time < start + ROAR_TIME
}
