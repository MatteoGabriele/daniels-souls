import { queueMusicSection } from './audio/music'
import { sounds } from './audio/sounds'
import { jukeboxes } from './level'
import type { SaveState } from './state'
import { say, showToast, type World } from './world'

export interface JukeboxFx {
  index: number
  time: number
  fromX: number
  side: number
}

export const LIGHT_FX = { step: 0.22, hit: 0.3, on: 0.85, unlock: 1.15, done: 2.6 }

const REACH = 26
const STAND_OFF = 12
const SPARKS = ['#ffffff', '#bfe6ff', '#ffe27a']

export const isLit = (save: SaveState, index: number) => save.litJukeboxes.includes(index)

export const isLightingJukebox = (world: World) => world.jukeboxFx !== null && world.jukeboxFx.time < LIGHT_FX.unlock

function standX(fx: JukeboxFx): number {
  const box = jukeboxes[fx.index]
  return box ? box.x - fx.side * STAND_OFF : fx.fromX
}

export function autoLightJukebox(world: World): void {
  const player = world.player
  if (world.jukeboxFx || !player.onGround || player.dead) return
  const index = jukeboxes.findIndex((box, i) => !isLit(world.save, i) && Math.abs(player.x - box.x) < REACH && Math.abs(player.y - box.y) < 20)
  const box = jukeboxes[index]
  if (!box) return
  const side = player.x <= box.x ? 1 : -1
  world.jukeboxFx = { index, time: 0, fromX: player.x, side }
  player.vx = 0
  player.attack = null
  player.facing = side
}

const crossed = (before: number, after: number, mark: number) => before < mark && after >= mark

export function updateJukeboxFx(world: World, dt: number): void {
  const fx = world.jukeboxFx
  if (!fx) return
  const before = fx.time
  fx.time += dt
  const passed = (mark: number) => crossed(before, fx.time, mark)
  const player = world.player
  if (fx.time < LIGHT_FX.unlock) {
    player.x = fx.fromX + (standX(fx) - fx.fromX) * Math.min(1, fx.time / LIGHT_FX.step)
    player.vx = 0
  }
  if (passed(LIGHT_FX.hit)) hit(world, fx)
  if (passed(LIGHT_FX.on)) turnOn(world, fx)
  if (fx.time >= LIGHT_FX.done) world.jukeboxFx = null
}

function hit(world: World, fx: JukeboxFx): void {
  const box = jukeboxes[fx.index]
  if (!box) return
  sounds.jukeboxHit()
  if (world.save.litJukeboxes.length === 0) queueMusicSection('main')
  say(world, 'I gotta have faith!', 2.2)
  world.shake = 2
  for (let i = 0; i < 14; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.4
    const speed = 50 + Math.random() * 90
    world.particles.push({
      x: box.x - fx.side * 7, y: box.y - 12, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      life: 0.3 + Math.random() * 0.4, color: SPARKS[i % SPARKS.length] ?? '#fff', gravity: 360, floor: box.y, size: 1,
    })
  }
}

function turnOn(world: World, fx: JukeboxFx): void {
  const save = world.save
  save.litJukeboxes.push(fx.index)
  save.checkpoint = fx.index
  sounds.jukeboxOn()
  showToast(world, save.litJukeboxes.length === 1 ? 'Spot saved. If you die, you rise here.' : 'Spot saved.', 3.2)
}
