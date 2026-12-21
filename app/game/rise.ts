import { sounds } from './audio/sounds'
import type { Point } from './level'
import { say, type World } from './world'

export interface Rise extends Point {
  time: number
  lead: number
  story: boolean
}

export const TOMB = { crackA: 0.5, crackB: 1, shatter: 1.4, stand: 2, speak: 2.1, story: 2.6 }

const STORY_LEAD = 3.4
const RESPAWN_LEAD = 0.3
const DEBRIS = ['#8a8a92', '#6a6a72', '#b0b0b8', '#4a3a2a']

const CAPTIONS: [time: number, text: string][] = [
  [0.5, 'Behind Club Tropicana, they buried George.'],
  [2, 'The drinks were free. The price was his soul.'],
  [STORY_LEAD + TOMB.shatter, ''],
  [STORY_LEAD + TOMB.speak, 'Rise. Take it back.'],
]

export function startRise(world: World, story: boolean): void {
  const { x, y } = world.player
  world.rise = { x, y, time: 0, lead: story ? STORY_LEAD : RESPAWN_LEAD, story }
  world.player.facing = 1
  world.player.invulnerable = 0
  world.hud.cinematic = story
}

export function skipRise(world: World): void {
  const rise = world.rise
  if (!rise?.story || tombTime(rise) >= TOMB.shatter) return
  rise.time = rise.lead + TOMB.shatter - 0.01
  world.hud.caption = ''
}

export const tombTime = (rise: Rise) => rise.time - rise.lead

export const isRising = (world: World) => world.rise !== null && tombTime(world.rise) < TOMB.stand

export function updateRise(world: World, dt: number): void {
  const rise = world.rise
  if (!rise || tombTime(rise) >= TOMB.story) return
  const before = rise.time
  rise.time += dt
  const passed = (mark: number) => before < mark && rise.time >= mark
  const tomb = (mark: number) => passed(rise.lead + mark)
  if (tomb(0)) sounds.tombRumble()
  if (tomb(TOMB.crackA) || tomb(TOMB.crackB)) sounds.tombCrack()
  if (tomb(TOMB.shatter)) shatter(world, rise)
  if (!rise.story) return
  for (const [time, text] of CAPTIONS) if (passed(time)) world.hud.caption = text
  if (tomb(TOMB.speak)) say(world, 'Wake me up... go-go?', 2.4)
  if (tomb(TOMB.story)) {
    world.hud.cinematic = false
    world.hud.caption = ''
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
