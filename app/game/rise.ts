import { sounds } from './audio/sounds'
import { BACK_DOOR_X, floorY, type Point } from './level'
import { TILE } from './constants'
import type { World } from './world'

export interface Rise extends Point {
  time: number
  lead: number
  story: boolean
}

export const TOMB = { crackA: 0.5, crackB: 1, shatter: 1.4, stand: 2, story: 3.2 }
export const ENTRANCE = { step: 0.4, arrive: 2, story: 3.6 }

const STORY_LEAD = 8.4
const RESPAWN_LEAD = 0.3
const DEBRIS = ['#8a8a92', '#6a6a72', '#b0b0b8', '#4a3a2a']
const DUST = ['#6a5a4a', '#8a7a6a', '#ffd890']

const CAPTIONS: [time: number, text: string][] = [
  [0.8, 'Behind The Forge, the review queue hits nine thousand.'],
  [4.2, ''],
  [4.6, 'Daniel closes his laptop. Enough.'],
  [8, ''],
  [STORY_LEAD + 0.5, 'Time to stop it at the source.'],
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
  const rise = world.rise
  if (!rise?.story || riseTime(rise) >= 0) return
  rise.time = rise.lead
  world.hud.skippable = false
  world.hud.caption = ''
  slamDoor(world)
}

export const riseTime = (rise: Rise) => rise.time - rise.lead

const lockTime = (rise: Rise) => (rise.story ? ENTRANCE.arrive : TOMB.stand)
const endTime = (rise: Rise) => (rise.story ? ENTRANCE.story : TOMB.story)

export const isRising = (world: World) => world.rise !== null && riseTime(world.rise) < lockTime(world.rise)

export function updateRise(world: World, dt: number): void {
  const rise = world.rise
  if (!rise || riseTime(rise) >= endTime(rise)) return
  const before = rise.time
  rise.time += dt
  const passed = (mark: number) => before < mark && rise.time >= mark
  const at = (mark: number) => passed(rise.lead + mark)
  if (rise.story) updateEntrance(world, at)
  else updateTomb(world, rise, at)
  if (!rise.story) return
  if (at(0)) world.hud.skippable = false
  for (const [time, text] of CAPTIONS) if (passed(time)) world.hud.caption = text
  if (at(ENTRANCE.story)) {
    world.hud.cinematic = false
    world.hud.caption = ''
  }
}

function updateTomb(world: World, rise: Rise, at: (mark: number) => boolean): void {
  if (at(0)) sounds.tombRumble()
  if (at(TOMB.crackA) || at(TOMB.crackB)) sounds.tombCrack()
  if (at(TOMB.shatter)) shatter(world, rise)
}

function updateEntrance(world: World, at: (mark: number) => boolean): void {
  if (at(0)) slamDoor(world)
}

function slamDoor(world: World): void {
  sounds.doorSlam()
  world.shake = 2
  const floor = floorY(Math.floor(BACK_DOOR_X / TILE))
  for (let i = 0; i < 14; i++) {
    world.particles.push({
      x: BACK_DOOR_X + (Math.random() - 0.5) * 14, y: floor - 2 - Math.random() * 24,
      vx: 20 + Math.random() * 50, vy: -10 - Math.random() * 30, life: 0.4 + Math.random() * 0.5,
      color: DUST[i % DUST.length] ?? '#8a7a6a', gravity: 120, floor, size: 1,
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
      x: rise.x + (Math.random() - 0.5) * 10, y: rise.y - 6 - Math.random() * 12,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0.8 + Math.random() * 0.6,
      color: DEBRIS[i % DEBRIS.length] ?? '#888', gravity: 520, floor: rise.y, size: 1 + (i % 2),
    })
  }
}
