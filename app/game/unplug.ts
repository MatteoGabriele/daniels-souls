import { sounds } from './audio/sounds'
import { mainPlug, socket, type Point } from './level'
import type { LegPose } from './sprites'
import { burst, type World } from './world'

export const UNPLUG = {
  toss: 0.2,
  plant: 0.6,
  crouch: 0.8,
  jump: 1,
  grab: 1.25,
  pull: 2.35,
  land: 2.6,
  cut: 2.8,
  dark: 4.7,
  end: 6.1,
}

export interface LooseSword extends Point {
  spin: number
  planted: boolean
}

export interface UnplugPose extends Point {
  legs: LegPose
  armed: boolean
  hands: Point | null
  plug: Point
  sword: LooseSword | null
}

const TUGS = [1.5, 1.9]
const TUG_TIME = 0.3
const FLOOR = mainPlug.y
const START_X = socket.x - 20
const REACH = { x: 6, y: -18 }
const HANG_X = socket.x - 4 - REACH.x
const GRIP_Y = socket.y + 8
const HANG_Y = GRIP_Y - REACH.y
const SWORD_X = START_X - 26
const SPARKS = ['#ffffff', '#ffe27a', '#ff8a4a']

const lerp = (from: number, to: number, t: number) => from + (to - from) * t

const progress = (t: number, from: number, to: number) =>
  Math.max(0, Math.min(1, (t - from) / (to - from)))

const easeOut = (t: number) => 1 - (1 - t) ** 2

export function startUnplug(world: World): void {
  const player = world.player

  world.unplug = 0
  player.x = START_X
  player.y = FLOOR
  player.vx = 0
  player.attack = null
  player.facing = 1
  world.hud.prompt = ''
  world.hud.cinematic = true
}

export function updateUnplug(world: World, dt: number): boolean {
  if (world.unplug === null) {
    return false
  }

  const before = world.unplug

  world.unplug += dt

  const now = world.unplug
  const crossed = (time: number) => before < time && now >= time

  if (crossed(UNPLUG.toss)) {
    sounds.dash()
  }

  if (crossed(UNPLUG.plant)) {
    plantSword(world)
  }

  if (crossed(UNPLUG.jump)) {
    sounds.jump()
  }

  if (crossed(UNPLUG.grab)) {
    sounds.land()
  }

  for (const tug of TUGS) {
    if (crossed(tug)) {
      tugPlug(world)
    }
  }

  if (crossed(UNPLUG.pull)) {
    pull(world)
  }

  if (crossed(UNPLUG.land)) {
    land(world)
  }

  return now >= UNPLUG.end
}

export function darkness(world: World): number {
  if (world.unplug === null) {
    return 0
  }

  return progress(world.unplug, UNPLUG.cut, UNPLUG.dark)
}

function tugAmount(t: number): number {
  const strength = TUGS.reduce((sum, tug) => {
    const age = t - tug

    if (age >= 0 && age < TUG_TIME) {
      return sum + Math.sin((age / TUG_TIME) * Math.PI)
    }

    return sum
  }, 0)

  return strength
}

const tugsDone = (t: number) => TUGS.filter((tug) => t >= tug).length

function swordAt(t: number, armed: boolean): LooseSword | null {
  if (!armed || t < UNPLUG.toss) {
    return null
  }

  const u = progress(t, UNPLUG.toss, UNPLUG.plant)

  if (u >= 1) {
    return { x: SWORD_X, y: FLOOR, spin: 0, planted: true }
  }

  return {
    x: lerp(START_X, SWORD_X, u),
    y: lerp(FLOOR - 14, FLOOR, u) - Math.sin(u * Math.PI) * 34,
    spin: u * 11,
    planted: false,
  }
}

const inSocket = (out: number): Point => ({ x: socket.x, y: socket.y + 1 + out })

export const PLUGGED = inSocket(0)
const reach = (x: number, y: number): Point => ({ x: x + REACH.x, y: y + REACH.y })
const heldPlug = (hands: Point): Point => ({ x: hands.x + 3, y: hands.y - 6 })

export function unplugPose(t: number, armed: boolean): UnplugPose {
  const sword = swordAt(t, armed)
  const base = { sword, armed: armed && t < UNPLUG.toss, plug: inSocket(0) }

  if (t < UNPLUG.jump) {
    const throwing = armed && t >= UNPLUG.toss && t < UNPLUG.toss + 0.15
    const hands = throwing ? { x: START_X - 4, y: FLOOR - 16 } : null
    const isBent = t >= UNPLUG.crouch || t < UNPLUG.toss
    const legs: LegPose = isBent ? 'stance' : 'stand'

    return { ...base, x: START_X, y: FLOOR, legs, hands }
  }

  if (t < UNPLUG.grab) {
    const u = progress(t, UNPLUG.jump, UNPLUG.grab)
    const x = lerp(START_X, HANG_X, u)
    const y = lerp(FLOOR, HANG_Y, easeOut(u))

    return { ...base, x, y, legs: 'air', hands: reach(x, y) }
  }

  if (t < UNPLUG.pull) {
    const tug = tugAmount(t)
    const out = tugsDone(t) + tug * 2
    const hands = reach(HANG_X, HANG_Y + out)

    return {
      ...base,
      x: HANG_X - tug,
      y: HANG_Y + out,
      legs: tug > 0.3 ? 'stepA' : 'air',
      hands,
      plug: inSocket(out),
    }
  }

  if (t < UNPLUG.land) {
    const u = progress(t, UNPLUG.pull, UNPLUG.land)
    const y = lerp(HANG_Y + 3, FLOOR, u * u)
    const hands = reach(HANG_X, y)

    return { ...base, x: HANG_X, y, legs: 'air', hands, plug: heldPlug(hands) }
  }

  const hands = reach(HANG_X, FLOOR)

  return { ...base, x: HANG_X, y: FLOOR, legs: 'stance', hands, plug: heldPlug(hands) }
}

function sparkBurst(world: World, count: number, speed: number): void {
  for (let i = 0; i < count; i++) {
    const angle = Math.PI / 2 + (Math.random() - 0.5) * 2.6
    const velocity = speed * (0.5 + Math.random())

    world.particles.push({
      x: socket.x,
      y: socket.y + 6,
      vx: Math.cos(angle) * velocity,
      vy: -Math.abs(Math.sin(angle) * velocity) * 0.6,
      life: 0.3 + Math.random() * 0.4,
      color: SPARKS[i % SPARKS.length] ?? '#fff',
      gravity: 380,
      floor: FLOOR,
      size: 1,
    })
  }
}

function plantSword(world: World): void {
  sounds.swordPlant()
  world.shake = Math.max(world.shake, 2)
  burst(world, SWORD_X, FLOOR - 2, '#cfd6e6', 10, 70, 300)
}

function tugPlug(world: World): void {
  sounds.plugTug()
  world.shake = Math.max(world.shake, 1.5)
  sparkBurst(world, 5, 50)
}

function pull(world: World): void {
  sounds.unplug()
  world.shake = 3
  sparkBurst(world, 18, 90)
}

function land(world: World): void {
  sounds.land()
  world.shake = Math.max(world.shake, 2)
  burst(world, HANG_X, FLOOR - 1, '#8a8e9a', 8, 40, 200)
}
