import { sounds } from './audio/sounds'
import { FALL } from './bookcaseFall'
import { ADMIN_CORNER, isServerHallClear } from './level'
import { hasArrived, walkTowards } from './approach'
import type { HeldActions } from './input'
import { stopDaniel } from './matteoSneak'
import { startMonologue, type Line } from './monologue'
import { TILE } from './constants'
import { SHORT_CIRCUITS } from './shortCircuit'
import type { World } from './world'

export const SHELF_COUNT = 4
const PUSH = { start: 1, step: 0.8, each: 0.6, stagger: 0.07 }
const DROP = PUSH.start + PUSH.step * SHELF_COUNT + 0.4
export const TIMES = { drop: DROP, bare: DROP + FALL.pictureFlat, end: DROP + FALL.pictureFlat + 0.5 }
const QUAKE = { rise: 0.8, fade: 1.6, base: 0.9, jolt: 1.2, joltFade: 0.25 }
const LONG_AGO = 1000

export const BOOKCASE_X = ADMIN_CORNER.left * TILE + 158
const REACH = 40
const WATCH_SPOT = ADMIN_CORNER.left * TILE + 190
const LINES: Line[] = [{ speaker: 'Daniel', text: 'Who did that?' }]

export interface Bookcase {
  time: number | null
}

export const createBookcase = (): Bookcase => ({ time: null })

export const isPadBare = ({ save }: World) => save.padBare || save.ladderDown || save.speedrun

export const bookTime = (world: World): number | null => world.bookcase.time ?? (isPadBare(world) ? LONG_AGO : null)

export const smooth = (share: number) => {
  const at = Math.max(0, Math.min(1, share))
  return at * at * (3 - 2 * at)
}

export const pushShare = (time: number | null, shelf: number, book: number) =>
  time === null ? 0 : smooth((time - PUSH.start - shelf * PUSH.step - book * PUSH.stagger) / PUSH.each)

export function quakeAt(time: number): number {
  const swell = smooth(time / QUAKE.rise) * (1 - smooth((time - DROP) / QUAKE.fade))
  const sinceJolt = (time - PUSH.start) % PUSH.step
  const jolt = time < PUSH.start || time > DROP ? 0 : Math.exp(-sinceJolt / QUAKE.joltFade)
  return swell * (QUAKE.base + QUAKE.jolt * jolt)
}

export function nudgesAt(time: number): number {
  let nudges = 0
  for (let shelf = 1; shelf <= SHELF_COUNT; shelf++) nudges += smooth((time - PUSH.start - shelf * PUSH.step + 0.3) / 0.6)
  return nudges
}

export const isWatchingBooks = ({ bookcase }: World) => bookcase.time !== null && bookcase.time < TIMES.end

export const watchInput = ({ player }: World): HeldActions => walkTowards(player, WATCH_SPOT)

function isPassing(world: World): boolean {
  const { player, enemies, monologue, pad, hud } = world
  if (monologue || pad || hud.bossVisible || !player.onGround) return false
  return Math.abs(player.x - BOOKCASE_X) <= REACH && isServerHallClear(enemies)
}

export function updateBookcase(world: World, dt: number): void {
  const { bookcase, player } = world
  if (bookcase.time === null) {
    if (isPadBare(world) || !isPassing(world)) return
    stopDaniel(world)
    bookcase.time = 0
    sounds.shelfGlow()
    sounds.cornerQuake(DROP + QUAKE.fade)
    return
  }
  const before = bookcase.time
  bookcase.time += dt
  if (isWatchingBooks(world) && hasArrived(player, WATCH_SPOT)) player.facing = -1
  world.shake = Math.max(world.shake, quakeAt(bookcase.time))
  playScene(world, before, bookcase.time)
  if (bookcase.time >= TIMES.bare) world.save.padBare = true
}

function playScene(world: World, before: number, time: number): void {
  const passes = (at: number) => before < at && time >= at
  for (let shelf = 0; shelf < SHELF_COUNT; shelf++) if (passes(PUSH.start + shelf * PUSH.step)) sounds.booksSlide()
  for (const { at } of SHORT_CIRCUITS) if (passes(at)) sounds.wireCrackle(1)
  if (passes(DROP + FALL.bookHits)) sounds.woodTap(0.5)
  if (passes(DROP + FALL.bookLands)) sounds.bookThud()
  if (passes(DROP + FALL.pictureHit)) sounds.woodTap(1)
  if (passes(DROP + FALL.pictureLands)) sounds.woodTap(0.8)
  if (passes(DROP + FALL.pictureFlat)) sounds.frameSlap()
  if (passes(DROP + FALL.broomLands)) sounds.woodTap(0.6)
  if (passes(TIMES.end)) startMonologue(world, LINES)
}
