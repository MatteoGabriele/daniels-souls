import { queueHymn } from './audio/music'
import { sounds } from './audio/sounds'
import { SWORD } from './attacks'
import { terminals } from './level'
import type { SaveState } from './state'
import type { World } from './world'

export interface TerminalFx {
  index: number
  time: number
  fromX: number
  side: number
}

export const LIGHT_FX = { step: 0.22, hit: 0.3, on: 0.85, unlock: 1.15, done: 2.6 }

const SWING_TIME = SWORD.durations[0] ?? 0.34
const SWING_AT = LIGHT_FX.hit - SWING_TIME * SWORD.strikeFrom
const REACH = 26
const STAND_OFF = 10
const SPARKS = ['#ffffff', '#bfe6ff', '#ffe27a']

export const isLit = (save: SaveState, index: number) => save.litTerminals.includes(index)

export const isLightingTerminal = (world: World) =>
  world.terminalFx !== null && world.terminalFx.time < LIGHT_FX.unlock

function standX(fx: TerminalFx): number {
  const box = terminals[fx.index]

  return box ? box.x - fx.side * STAND_OFF : fx.fromX
}

export function autoLightTerminal(world: World): void {
  const player = world.player

  if (world.terminalFx || !player.onGround || player.dead) {
    return
  }

  const index = terminals.findIndex((box, i) => {
    const isInReach = Math.abs(player.x - box.x) < REACH
    const isLevel = Math.abs(player.y - box.y) < 20

    return isInReach && isLevel && !isLit(world.save, i)
  })

  const box = terminals[index]

  if (!box) {
    return
  }

  const side = player.x <= box.x ? 1 : -1

  world.terminalFx = { index, time: 0, fromX: player.x, side }
  player.vx = 0
  player.attack = null
  player.facing = side
}

const crossed = (before: number, after: number, mark: number) => before < mark && after >= mark

export function updateTerminalFx(world: World, dt: number): void {
  const fx = world.terminalFx

  if (!fx) {
    return
  }

  const before = fx.time

  fx.time += dt

  const passed = (mark: number) => crossed(before, fx.time, mark)
  const player = world.player

  if (fx.time < LIGHT_FX.unlock) {
    player.x = fx.fromX + (standX(fx) - fx.fromX) * Math.min(1, fx.time / LIGHT_FX.step)
    player.vx = 0
  }

  if (world.save.hasSword) {
    swingSword(world, dt, passed(SWING_AT))
  }

  if (passed(LIGHT_FX.hit)) {
    hit(world, fx)
  }

  if (passed(LIGHT_FX.on)) {
    turnOn(world, fx)
  }

  if (fx.time >= LIGHT_FX.done) {
    world.terminalFx = null
  }
}

function swingSword(world: World, dt: number, starts: boolean): void {
  const player = world.player

  if (starts) {
    player.attack = {
      combo: 0,
      timeLeft: SWING_TIME,
      duration: SWING_TIME,
      struck: new Set(),
      queued: false,
      lunged: true,
      impact: true,
    }

    sounds.swordSwing(0)

    return
  }

  if (!player.attack || !isLightingTerminal(world)) {
    return
  }

  player.attack.timeLeft -= dt

  if (player.attack.timeLeft <= 0) {
    player.attack = null
  }
}

function hit(world: World, fx: TerminalFx): void {
  const box = terminals[fx.index]

  if (!box) {
    return
  }

  sounds.terminalHit()

  if (world.save.litTerminals.length === 0 && world.save.unmaskedAgent) {
    queueHymn()
  }

  world.shake = 2

  for (let i = 0; i < 14; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.4
    const speed = 50 + Math.random() * 90

    world.particles.push({
      x: box.x - fx.side * 5,
      y: box.y - 12,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.3 + Math.random() * 0.4,
      color: SPARKS[i % SPARKS.length] ?? '#fff',
      gravity: 360,
      floor: box.y,
      size: 1,
    })
  }
}

function turnOn(world: World, fx: TerminalFx): void {
  const save = world.save

  save.litTerminals.push(fx.index)
  save.checkpoint = fx.index
  sounds.terminalOn()
}
