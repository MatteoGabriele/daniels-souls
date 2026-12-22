import { drawEnemy, drawPlayer, drawSmoke, drawStash, drawWarningGlow, lookOf } from './art/actors'
import { drawEssence } from './art/soul'
import { bakeCoast, bakeSky, COAST_WIDTH } from './art/backdrop'
import { drawFaithAura, drawFaithBeam } from './art/faithLight'
import { drawPool } from './art/pool'
import { drawShot } from './art/skeleton'
import { drawDroppedSword } from './art/sword'
import { drawGrave, drawRisingGeorge } from './art/grave'
import { drawRecovery } from './art/recovery'
import { drawJukeboxState } from './art/jukebox'
import { drawJukeboxPunch } from './art/jukeboxPunch'
import { drawPoolDeckLights } from './art/poolDeckLights'
import { isLightingJukebox, isLit } from './jukebox'
import { bakeWorld } from './art/world'
import type { View } from './camera'
import { ROWS, TILE, VIEW_HEIGHT, VIEW_WIDTH } from './constants'
import { arena, exitDoor, jukeboxes, signs, YARD_END } from './level'
import { addGlow, drawText, fillRect } from './pixel'
import { isRising } from './rise'
import type { World } from './world'

type Ctx = CanvasRenderingContext2D

const BOSS_WAVE = ['#ff9ad0', '#ffe9f4']
const SWORD_WAVE = ['#ffe27a', '#ffffff']
const FADE_TIME = 1.2

export interface Scenery {
  sky: HTMLCanvasElement
  coast: HTMLCanvasElement
  world: HTMLCanvasElement
}

export function bakeScenery(): Scenery {
  return { sky: bakeSky(), coast: bakeCoast(), world: bakeWorld() }
}

export function renderWorld(ctx: Ctx, scenery: Scenery, world: World, view: View): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  drawBackdrop(ctx, scenery, view)
  ctx.translate(-view.x, -view.y)
  drawSignsAndLights(ctx, world)
  drawGates(ctx, world)
  drawPool(ctx, world.floats, world.clock)
  if (world.save.stash) drawStash(ctx, world.save.stash, world.clock, lookOf(world.save.hasSword))
  for (const particle of world.particles) {
    if (particle.floor !== null) fillRect(ctx, particle.color, particle.x, particle.y, particle.size, 1)
  }
  for (const essence of world.essences) drawEssence(ctx, essence)
  if (world.blast) drawFaithBeam(ctx, world.blast)
  for (const enemy of world.enemies) drawEnemy(ctx, enemy, world.clock)
  const drop = world.save.swordDrop
  if (drop) drawDroppedSword(ctx, drop, world.clock)
  drawGrave(ctx, world.rise)
  const look = lookOf(world.save.hasSword)
  if (world.rise && isRising(world)) drawRisingGeorge(ctx, world.rise, look)
  else if (world.jukeboxFx && isLightingJukebox(world) && !world.save.hasSword) drawJukeboxPunch(ctx, world.player, world.jukeboxFx)
  else drawPlayer(ctx, world.player, world.clock, world.save.hasSword)
  for (const shot of world.shots) drawShot(ctx, shot)
  drawShockwaves(ctx, world)
  for (const enemy of world.enemies) drawWarningGlow(ctx, enemy)
  for (const smoke of world.smokes) drawSmoke(ctx, smoke)
  for (const particle of world.particles) {
    if (particle.floor === null) fillRect(ctx, particle.color, particle.x, particle.y, 1, 1)
  }
  if (world.blast) drawFaithAura(ctx, world.blast, world.player)
  if (world.recovery) drawRecovery(ctx, world.recovery, world.player)
  for (const floater of world.floaters) drawText(ctx, floater.text, floater.x - 3, floater.y - floater.time * 14, '#ffe27a')
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  if (world.rise?.story) drawFade(ctx, world.rise.time)
}

function drawFade(ctx: Ctx, time: number): void {
  if (time >= FADE_TIME) return
  ctx.globalAlpha = 1 - time / FADE_TIME
  fillRect(ctx, '#000', 0, 0, VIEW_WIDTH, VIEW_HEIGHT)
  ctx.globalAlpha = 1
}

function drawBackdrop(ctx: Ctx, scenery: Scenery, view: View): void {
  ctx.drawImage(scenery.sky, 0, view.y, VIEW_WIDTH, VIEW_HEIGHT, 0, 0, VIEW_WIDTH, VIEW_HEIGHT)
  const offset = Math.round(view.x * 0.25) % COAST_WIDTH
  const firstWidth = Math.min(COAST_WIDTH - offset, VIEW_WIDTH)
  ctx.drawImage(scenery.coast, offset, view.y, firstWidth, VIEW_HEIGHT, 0, 0, firstWidth, VIEW_HEIGHT)
  if (firstWidth < VIEW_WIDTH) {
    ctx.drawImage(scenery.coast, 0, view.y, VIEW_WIDTH - firstWidth, VIEW_HEIGHT, firstWidth, 0, VIEW_WIDTH - firstWidth, VIEW_HEIGHT)
  }
  ctx.drawImage(scenery.world, view.x, view.y, VIEW_WIDTH, VIEW_HEIGHT, 0, 0, VIEW_WIDTH, VIEW_HEIGHT)
}

function drawSignsAndLights(ctx: Ctx, world: World): void {
  const clock = world.clock
  const flicker = Math.floor(clock * 7) % 17 === 0
  drawText(ctx, 'CLUB TROP', YARD_END + 22, 40, '#ffd0e6', 2)
  drawText(ctx, 'I', YARD_END + 22 + 9 * 8, 40, flicker ? '#ffd0e6' : '#5a2a3a', 2)
  drawText(ctx, 'CANA', YARD_END + 22 + 10 * 8, 40, '#ffd0e6', 2)
  addGlow(ctx, 'rgba(255,61,139,.35)', YARD_END + 78, 45, 50, 0.4)
  drawText(ctx, 'BAR', 82 * TILE + 40, 40, '#ffd0e6', 2)
  addGlow(ctx, 'rgba(255,61,139,.3)', 82 * TILE + 52, 44, 24, 0.6)
  drawText(ctx, 'POOL', 122 * TILE, 46, '#c8f6ff', 2)
  addGlow(ctx, 'rgba(80,220,255,.3)', 122 * TILE + 15, 50, 24, 0.6)
  drawPoolDeckLights(ctx, clock)
  for (const sign of signs) drawTipMark(ctx, sign.x, sign.y)
  jukeboxes.forEach((box, i) => {
    drawJukeboxState(ctx, box, isLit(world.save, i), clock, world.jukeboxFx?.index === i ? world.jukeboxFx : null)
  })
  if (world.save.hordeCleared) {
    fillRect(ctx, '#06030a', exitDoor.x - 9, exitDoor.y - 28, 18, 28)
    addGlow(ctx, 'rgba(140,170,255,.5)', exitDoor.x, exitDoor.y - 14, 26)
  }
}

const TIP_MARK = [-9, -7, -5, 5, 7, 9]

function drawTipMark(ctx: Ctx, x: number, floor: number): void {
  for (const dx of TIP_MARK) fillRect(ctx, '#e8dcc0', x + dx, floor - 1, 1, 1)
  fillRect(ctx, '#e8dcc0', x - 1, floor - 2, 3, 1)
  fillRect(ctx, '#e8dcc0', x, floor - 3, 1, 1)
}

function drawGates(ctx: Ctx, world: World): void {
  if (!world.gatesClosed) return
  for (const col of [arena.left, arena.right]) {
    fillRect(ctx, '#5a5c64', col * TILE, 0, TILE, (ROWS - 2) * TILE)
    for (let y = 0; y < (ROWS - 2) * TILE; y += 6) fillRect(ctx, '#3a3c44', col * TILE, y, TILE, 2)
    fillRect(ctx, '#e0303c', col * TILE + 6, 8, 4, 4)
  }
}

function drawShockwaves(ctx: Ctx, world: World): void {
  for (const wave of world.waves) {
    for (let i = 0; i < 7; i++) {
      const height = Math.max(1, 7 - i)
      const lift = Math.max(0, 7 - i) * (0.6 + 0.4 * Math.sin(world.clock * 30))
      const colors = wave.friendly ? SWORD_WAVE : BOSS_WAVE
      fillRect(ctx, colors[i % 2] ?? '#fff', wave.x - wave.direction * i, wave.y - 2 - lift, 1, height)
    }
  }
}
