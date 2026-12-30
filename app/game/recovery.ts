import { clamp } from '#engine/math'
import { duckMusic } from './audio/music'
import { sounds } from './audio/sounds'
import type { Point } from './level'
import type { Stash } from './state'
import { showToast, type World } from './world'

export interface Mote {
  angle: number
  radius: number
  delay: number
  spin: number
}

export interface Recovery extends Point {
  time: number
  amount: number
  absorbed: boolean
  motes: Mote[]
}

export const RECOVERY = { fly: 0.75, absorb: 1, done: 1.9 }

const BURST_COLORS = ['#ffe27a', '#ffffff', '#ffb84a']

export function startRecovery(world: World, stash: Stash): void {
  world.save.souls += stash.amount
  world.save.stash = null

  const count = Math.min(40, 10 + stash.amount * 2)

  world.recovery = {
    x: stash.x,
    y: stash.y - 10,
    time: 0,
    amount: stash.amount,
    absorbed: false,
    motes: Array.from({ length: count }, (_, i) => ({
      angle: (i / count) * Math.PI * 2,
      radius: 18 + Math.random() * 22,
      delay: Math.random() * 0.25,
      spin: 4 + Math.random() * 3,
    })),
  }

  world.freeze = 0.15
  world.shake = 4
  duckMusic(RECOVERY.done)
  sounds.recover()
}

export function moteProgress(recovery: Recovery, mote: Mote): number {
  return clamp((recovery.time - mote.delay) / RECOVERY.fly)
}

export function updateRecovery(world: World, dt: number): void {
  const recovery = world.recovery

  if (!recovery) {
    return
  }

  recovery.time += dt

  if (!recovery.absorbed && recovery.time >= RECOVERY.absorb) {
    absorb(world, recovery)
  }

  if (recovery.time >= RECOVERY.done) {
    world.recovery = null
  }
}

function absorb(world: World, recovery: Recovery): void {
  recovery.absorbed = true

  const { x, y } = world.player

  world.shake = 6
  world.hud.soulPulse++
  world.floaters.push({ x: x - 8, y: y - 30, text: `+${recovery.amount}`, time: 0 })
  showToast(world, `${recovery.amount} Souls recovered.`, 3.2)

  for (let i = 0; i < 36; i++) {
    const angle = (i / 36) * Math.PI * 2
    const speed = 70 + Math.random() * 70

    world.particles.push({
      x,
      y: y - 10,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 30,
      life: 0.5 + Math.random() * 0.5,
      color: BURST_COLORS[i % BURST_COLORS.length] ?? '#fff',
      gravity: 160,
      floor: null,
      size: 1,
    })
  }
}
