import { sounds } from './audio/sounds'
import type { Cat } from './cat'
import { findSoul } from './catFetch'
import { pawDust } from './catFx'
import { gaitOf, isBigCat } from './catGait'
import { findPrey } from './catHunt'
import { brake, isWayClear, steer } from './catMotion'
import { ADMIN_CORNER, areaAt, plushSpot, type Point } from './level'
import { startMonologue, type Line } from './monologue'
import {
  battlePlay,
  FIRST_REACH,
  firstPlay,
  FISH_TIMES,
  NUDGE_REACH,
  PLAY_REACH,
  playAgain,
  type PlushBeat,
} from './plushBeats'
import type { SaveState } from './state'
import { TILE } from './constants'
import { burst, type World } from './world'

export interface CrabPlush extends Point {
  flip: boolean
}

export interface PlushPlay {
  beats: PlushBeat[]
  index: number
  time: number
}

const FOUND_SLIDE = 25
const CORNER_RIGHT = (ADMIN_CORNER.left + ADMIN_CORNER.cols) * TILE
const DANIEL_NEAR = CORNER_RIGHT - 24
const DANIEL_GONE = CORNER_RIGHT + 24
const SAME_LEVEL = 4
const ARRIVE = 2
const APPROACH_LIMIT = 5
const GIVE_UP_REST = 6
const SHORT_REST = 3
const LONG_REST = { min: 12, max: 24 }
const SLIDE_TIME = 0.7
const NUDGE_AT = 0.6
const ROLL_TIME = 1.1
const ROLL_HOPS = 8
const KICK_RATE = 14
const HUG_HEIGHT = 2
const REACH = { x: 20, y: 4 }
const LEAP_HEIGHT = { long: 9, short: 5 }
const CRAB_LINES: Line[] = [{ speaker: 'Daniel', text: '...A crab. Uh!' }]
const DUST = '#8a8e9a'
const FUR = '#f2f0ea'
const PAW_RING = 620

export const createCrabPlush = ({ foundPlush }: SaveState): CrabPlush => {
  const slide = foundPlush ? FOUND_SLIDE : 0

  return {
    x: plushSpot.x + slide,
    y: plushSpot.y,
    flip: false,
  }
}

export const beatOf = ({ plushPlay }: Cat): PlushBeat | undefined =>
  plushPlay?.beats[plushPlay.index]

export const isKickFrame = ({ plushPlay }: Cat) =>
  plushPlay !== null && Math.floor(plushPlay.time * KICK_RATE) % 2 === 1

const isBusy = (world: World, cat: Cat) =>
  world.hud.bossVisible || findPrey(world, cat) !== undefined || findSoul(world, cat) !== undefined

export function wantsPlush(world: World, cat: Cat): boolean {
  const { player } = world

  if (cat.plushRest > 0 || areaAt(player.x) !== 'watchRoom' || player.x > DANIEL_NEAR) {
    return false
  }

  return Math.abs(cat.y - plushSpot.y) < SAME_LEVEL && !isBusy(world, cat)
}

function reachOf(world: World): number {
  if (isBigCat(world)) {
    return NUDGE_REACH
  }

  return world.save.foundPlush ? PLAY_REACH : FIRST_REACH
}

export function approachPlush(world: World, cat: Cat, dt: number): void {
  cat.plushTime += dt

  const dx = world.plush.x - reachOf(world) - cat.x
  const direction = Math.sign(dx)

  if (
    cat.plushTime > APPROACH_LIMIT ||
    (Math.abs(dx) > ARRIVE && !isWayClear(cat, direction, world.blocked))
  ) {
    Object.assign(cat, { plushTime: 0, plushRest: GIVE_UP_REST })

    return
  }

  if (Math.abs(dx) > ARRIVE) {
    const { base, gain, sprint, acceleration } = gaitOf(world)

    cat.facing = direction
    steer(cat, direction * Math.min(sprint, base + Math.abs(dx) * gain), dt, acceleration)

    return
  }

  brake(cat, dt)

  if (Math.abs(cat.vx) < 5) {
    startPlushPlay(world, cat)
  }
}

function beatsFor(world: World) {
  const { save, plush } = world

  if (isBigCat(world)) {
    return battlePlay(plush.x, !save.foundPlush)
  }

  return save.foundPlush ? playAgain(plush.x) : firstPlay(plush.x)
}

function startPlushPlay(world: World, cat: Cat): void {
  const beats = beatsFor(world)

  Object.assign(cat, {
    mode: 'plush',
    plushPlay: { beats, index: 0, time: 0 },
    vx: 0,
    vy: 0,
    facing: 1,
    plushTime: 0,
    stuckTime: 0,
    apartTime: 0,
  })
}

export function updatePlushPlay(world: World, cat: Cat, dt: number): void {
  const play = cat.plushPlay
  const beat = beatOf(cat)

  if (
    !play ||
    !beat ||
    world.player.x > DANIEL_GONE ||
    areaAt(world.player.x) !== 'watchRoom' ||
    isBusy(world, cat)
  ) {
    stopPlushPlay(world, cat, SHORT_REST)

    return
  }

  const before = play.time

  play.time += dt
  playBeat(world, cat, beat, before, play.time)

  if (play.time < beat.seconds) {
    return
  }

  endBeat(world, cat, beat)
  play.index++
  play.time = 0

  if (!beatOf(cat)) {
    stopPlushPlay(world, cat, LONG_REST.min + Math.random() * (LONG_REST.max - LONG_REST.min))
  }
}

function playBeat(world: World, cat: Cat, beat: PlushBeat, before: number, time: number): void {
  const { plush } = world
  const passes = (at: number) => before < at && time >= at
  const share = Math.min(1, time / beat.seconds)
  const [catFrom, catTo] = beat.cat
  const pounceHeight = catTo - catFrom > 10 ? LEAP_HEIGHT.long : LEAP_HEIGHT.short
  const leap = beat.move === 'pounce' ? pounceHeight : 0

  Object.assign(cat, {
    x: catFrom + (catTo - catFrom) * share,
    y: plushSpot.y - Math.sin(share * Math.PI) * leap,
    onGround: leap === 0,
  })

  const kicking = beat.move === 'kick'
  const lifted = kicking && isKickFrame(cat)
  const slideFrom = beat.move === 'nudge' ? NUDGE_AT : 0

  const hugHeight = kicking ? HUG_HEIGHT + Number(lifted) : 0

  Object.assign(plush, {
    x: slideX(beat.crab, time - slideFrom) + Number(lifted),
    y: plushSpot.y - hugHeight,
    flip: lifted,
  })

  const isReachingIn = beat.move === 'fish' && FISH_TIMES.some(passes)

  if (isReachingIn) {
    sounds.pawTap(PAW_RING)
  }

  if (beat.move === 'pounce' && before === 0) {
    sounds.catHop()
  }

  if (kicking && Math.floor(time * 3) > Math.floor(before * 3)) {
    sounds.plushKick()
    burst(world, plush.x, plush.y - 3, FUR, 1, 24)
  }

  if (beat.move === 'nudge' && passes(NUDGE_AT)) {
    sounds.plushKick()
    markFound(world)
  }
}

function slideX([from, to]: PlushBeat['crab'], time: number): number {
  const share = Math.max(0, Math.min(1, time / SLIDE_TIME))

  return from + (to - from) * (1 - (1 - share) ** 3)
}

function endBeat(world: World, cat: Cat, beat: PlushBeat): void {
  if (beat.move === 'fish') {
    markFound(world)
  }

  if (beat.move === 'pounce') {
    pawDust(world, cat.x, plushSpot.y)
  }
}

function markFound(world: World): void {
  if (world.save.foundPlush) {
    return
  }

  world.save.foundPlush = true
  burst(world, world.plush.x + 2, plushSpot.y - 3, DUST, 4, 22)
}

function stopPlushPlay(world: World, cat: Cat, plushRest: number): void {
  Object.assign(cat, {
    mode: 'follow',
    plushPlay: null,
    plushRest,
    plushTime: 0,
    y: plushSpot.y,
    onGround: true,
  })

  Object.assign(world.plush, { y: plushSpot.y, flip: false })
}

export function stopFirstPlay(world: World): void {
  const { cat } = world

  if (!cat) {
    return
  }

  if (cat.plushPlay) {
    stopPlushPlay(world, cat, SHORT_REST)
  } else {
    cat.plushRest = Math.max(cat.plushRest, SHORT_REST)
  }
}

export function rollOutPlush(world: World, before: number, time: number): void {
  if (before === 0) {
    markFound(world)
  }

  if (before >= ROLL_TIME) {
    return
  }

  const left = 1 - Math.min(1, time / ROLL_TIME)
  const hop = Math.abs(Math.sin(time * ROLL_HOPS)) * 3 * left ** 2
  const isRolling = left > 0

  Object.assign(world.plush, {
    x: plushSpot.x + FOUND_SLIDE * (1 - left ** 2),
    y: plushSpot.y - hop,
    flip: isRolling && Math.floor(time * 9) % 2 === 1,
  })
}

export const isNearPlush = ({ save, player, plush }: World) => {
  return (
    save.foundPlush &&
    !save.speedrun &&
    player.onGround &&
    Math.abs(player.x - plush.x) < REACH.x &&
    Math.abs(player.y - plush.y) < REACH.y
  )
}

export function lookAtPlush(world: World): void {
  const { player, plush } = world

  player.facing = Math.sign(plush.x - player.x) || player.facing
  startMonologue(world, CRAB_LINES)
}
