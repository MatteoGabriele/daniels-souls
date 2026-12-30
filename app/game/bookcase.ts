import { sounds } from './audio/sounds'
import { FALL } from './bookcaseFall'
import { ADMIN_CORNER, areaAt } from './level'
import { stopDaniel } from './matteoSneak'
import { startMonologue, type Line } from './monologue'
import { TILE } from './constants'
import { SHORT_CIRCUITS } from './shortCircuit'
import type { World } from './world'

export const SHELF_COUNT = 4
const PUSH = { start: 1, step: 0.8, each: 0.6, stagger: 0.07 }
const DROP = PUSH.start + PUSH.step * SHELF_COUNT + 0.4

export const TIMES = {
  drop: DROP,
  bare: DROP + FALL.pictureFlat,
  end: DROP + FALL.pictureFlat + 0.5,
}

const QUAKE = { rise: 0.8, fade: 1.6, base: 0.9, jolt: 1.2, joltFade: 0.25 }
const LONG_AGO = 1000

const LIBRARY_MIDDLE = ADMIN_CORNER.left * TILE + 182
const LINES: Line[] = [{ speaker: 'Daniel', text: 'Mmm, ok...' }]

export interface Bookcase {
  time: number | null
  isVisited: boolean
}

export const createBookcase = (): Bookcase => ({ time: null, isVisited: false })

export const isPadBare = ({ save }: World) => save.padBare || save.ladderDown || save.speedrun

export const bookTime = (world: World): number | null => {
  const defaultTime = isPadBare(world) ? LONG_AGO : null

  return world.bookcase.time ?? defaultTime
}

export const smooth = (share: number) => {
  const at = Math.max(0, Math.min(1, share))

  return at * at * (3 - 2 * at)
}

export const pushShare = (time: number | null, shelf: number, book: number) => {
  if (time === null) {
    return 0
  }

  return smooth((time - PUSH.start - shelf * PUSH.step - book * PUSH.stagger) / PUSH.each)
}

export function quakeAt(time: number): number {
  const swell = smooth(time / QUAKE.rise) * (1 - smooth((time - DROP) / QUAKE.fade))
  const sinceJolt = (time - PUSH.start) % PUSH.step
  const isStill = time < PUSH.start || time > DROP
  const jolt = isStill ? 0 : Math.exp(-sinceJolt / QUAKE.joltFade)

  return swell * (QUAKE.base + QUAKE.jolt * jolt)
}

export function nudgesAt(time: number): number {
  let nudges = 0

  for (let shelf = 1; shelf <= SHELF_COUNT; shelf++) {
    nudges += smooth((time - PUSH.start - shelf * PUSH.step + 0.3) / 0.6)
  }

  return nudges
}

export const isWatchingBooks = ({ bookcase }: World) =>
  bookcase.time !== null && bookcase.time < TIMES.end

export function jamHatch(world: World): boolean {
  const { bookcase, player } = world

  if (
    areaAt(player.x) !== 'watchRoom' ||
    bookcase.time !== null ||
    !bookcase.isVisited ||
    isPadBare(world)
  ) {
    return false
  }

  stopDaniel(world)
  player.facing = -1
  bookcase.time = 0
  sounds.hatchJams()
  sounds.shelfGlow()
  sounds.cornerQuake(DROP + QUAKE.fade)

  return true
}

export function updateBookcase(world: World, dt: number): void {
  const { bookcase, player } = world

  if (bookcase.time === null) {
    if (areaAt(player.x) === 'watchRoom' && player.x <= LIBRARY_MIDDLE) {
      bookcase.isVisited = true
    }

    return
  }

  const before = bookcase.time

  bookcase.time += dt
  world.shake = Math.max(world.shake, quakeAt(bookcase.time))
  playScene(world, before, bookcase.time)

  if (bookcase.time >= TIMES.bare) {
    world.save.padBare = true
  }
}

function playScene(world: World, before: number, time: number): void {
  const passes = (at: number) => before < at && time >= at

  for (let shelf = 0; shelf < SHELF_COUNT; shelf++) {
    if (passes(PUSH.start + shelf * PUSH.step)) {
      sounds.booksSlide()
    }
  }

  for (const { at } of SHORT_CIRCUITS) {
    if (passes(at)) {
      sounds.wireCrackle(1)
    }
  }

  if (passes(DROP + FALL.bookHits)) {
    sounds.woodTap(0.5)
  }

  if (passes(DROP + FALL.bookLands)) {
    sounds.bookThud()
  }

  if (passes(DROP + FALL.pictureHit)) {
    sounds.woodTap(1)
  }

  if (passes(DROP + FALL.pictureLands)) {
    sounds.woodTap(0.8)
  }

  if (passes(DROP + FALL.pictureFlat)) {
    sounds.frameSlap()
  }

  if (passes(DROP + FALL.broomLands)) {
    sounds.woodTap(0.6)
  }

  if (passes(TIMES.end)) {
    startMonologue(world, LINES)
  }
}
