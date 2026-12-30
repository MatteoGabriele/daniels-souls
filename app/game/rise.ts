import { sounds } from './audio/sounds'
import { BACK_DOOR_X, floorY, type Point } from './level'
import { TILE } from './constants'
import { startMonologue, stopMonologue, type Line } from './monologue'
import type { World } from './world'

export interface Rise extends Point {
  time: number
  lead: number
  story: boolean
}

export const TOMB = { crackA: 0.5, crackB: 1, shatter: 1.4, stand: 2, story: 3.2 }
export const ENTRANCE = { step: 0.4, arrive: 2, story: 2.3 }

const STORY_LEAD = 1.2
const OPENING_TALK = 0.9
const RESPAWN_LEAD = 0.3
const DEBRIS = ['#8a8a92', '#6a6a72', '#b0b0b8', '#4a3a2a']
const DUST = ['#6a5a4a', '#8a7a6a', '#ffd890']

const narrate = (text: string): Line => ({ speaker: '', text })

const BEFORE_DOOR: Line[] = [
  narrate(
    'Behind The Forge, the review queue hits nine thousand. Daniel closes his laptop. Enough.',
  ),
]

const BEFORE_NEXT_DOOR: Line[] = [
  narrate('A new pull request opened. Then nine thousand more. Daniel picks up The Edge. Again.'),
]

export function startRise(world: World, story: boolean): void {
  const { x, y } = world.player

  world.rise = { x, y, time: 0, lead: story ? STORY_LEAD : RESPAWN_LEAD, story }
  world.player.facing = 1
  world.player.invulnerable = 0
  world.hud.cinematic = story
  world.hud.skippable = story
}

export function skipRise(world: World): void {
  if (!world.rise?.story || riseTime(world.rise) >= 0) {
    return
  }

  stopMonologue(world)
  openDoor(world)
}

function openDoor(world: World): void {
  const rise = world.rise

  if (!rise) {
    return
  }

  rise.time = rise.lead
  world.hud.skippable = false
  slamDoor(world)
}

export const riseTime = (rise: Rise) => rise.time - rise.lead

const lockTime = (rise: Rise) => (rise.story ? ENTRANCE.arrive : TOMB.stand)
const endTime = (rise: Rise) => (rise.story ? ENTRANCE.story : TOMB.story)

export const isRising = (world: World) =>
  world.rise !== null && riseTime(world.rise) < lockTime(world.rise)

export const isEntering = (world: World) =>
  world.rise !== null && world.rise.story && riseTime(world.rise) < ENTRANCE.story

export function updateRise(world: World, dt: number): void {
  const rise = world.rise

  if (!rise || (riseTime(rise) >= endTime(rise) && !world.hud.cinematic)) {
    return
  }

  const before = rise.time

  rise.time += dt

  if (rise.story && before < rise.lead) {
    rise.time = Math.min(rise.time, rise.lead - 0.001)
  }

  const passed = (mark: number) => before < mark && rise.time >= mark
  const at = (mark: number) => passed(rise.lead + mark)

  if (!rise.story) {
    updateTomb(world, rise, at)

    return
  }

  if (passed(OPENING_TALK)) {
    const openingLines = world.save.cycle > 0 ? BEFORE_NEXT_DOOR : BEFORE_DOOR

    startMonologue(world, openingLines, openDoor)
  }

  if (riseTime(rise) >= endTime(rise) && !world.monologue) {
    world.hud.cinematic = false
  }
}

function updateTomb(world: World, rise: Rise, at: (mark: number) => boolean): void {
  if (at(0)) {
    sounds.tombRumble()
  }

  if (at(TOMB.crackA) || at(TOMB.crackB)) {
    sounds.tombCrack()
  }

  if (at(TOMB.shatter)) {
    shatter(world, rise)
  }
}

function slamDoor(world: World): void {
  sounds.doorSlam()
  world.shake = 2

  const floor = floorY(Math.floor(BACK_DOOR_X / TILE))

  for (let i = 0; i < 14; i++) {
    world.particles.push({
      x: BACK_DOOR_X + (Math.random() - 0.5) * 14,
      y: floor - 2 - Math.random() * 24,
      vx: 20 + Math.random() * 50,
      vy: -10 - Math.random() * 30,
      life: 0.4 + Math.random() * 0.5,
      color: DUST[i % DUST.length] ?? '#8a7a6a',
      gravity: 120,
      floor,
      size: 1,
    })
  }
}

function shatter(world: World, rise: Rise): void {
  sounds.tombShatter()
  world.shake = 3

  for (let i = 0; i < 18; i++) {
    const angle = -Math.PI * (0.15 + Math.random() * 0.7)
    const speed = 60 + Math.random() * 90

    world.particles.push({
      x: rise.x + (Math.random() - 0.5) * 10,
      y: rise.y - 6 - Math.random() * 12,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.8 + Math.random() * 0.6,
      color: DEBRIS[i % DEBRIS.length] ?? '#888',
      gravity: 520,
      floor: rise.y,
      size: 1 + (i % 2),
    })
  }
}
