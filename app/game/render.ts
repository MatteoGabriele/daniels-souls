import { drawEnemy, drawEssence, drawPlayer, drawSmoke, drawStash, drawWarningGlow, lookOf } from './art/actors'
import { bakeCity, bakeSky, CITY_WIDTH } from './art/backdrop'
import { drawFaithAura, drawFaithBeam } from './art/faithLight'
import { drawCrackedWall, drawVipCurtain } from './art/barriers'
import { drawBouncer } from './art/bouncer'
import { drawDanceFloor } from './art/danceFloor'
import { drawNoteShot } from './art/sax'
import { drawDroppedSword } from './art/sword'
import { bakeWorld } from './art/world'
import type { View } from './camera'
import { ROWS, TILE, VIEW_HEIGHT, VIEW_WIDTH } from './constants'
import { arena, exitDoor, jukeboxes, mirrorBall, vipCurtain } from './level'
import { addGlow, drawText, fillEllipse, fillRect } from './pixel'
import type { World } from './world'

type Ctx = CanvasRenderingContext2D

export interface Scenery {
  sky: HTMLCanvasElement
  city: HTMLCanvasElement
  world: HTMLCanvasElement
}

export function bakeScenery(): Scenery {
  return { sky: bakeSky(), city: bakeCity(), world: bakeWorld() }
}

export function renderWorld(ctx: Ctx, scenery: Scenery, world: World, view: View): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  drawBackdrop(ctx, scenery, view)
  ctx.translate(-view.x, -view.y)
  drawSignsAndLights(ctx, world)
  drawGates(ctx, world)
  drawDanceFloor(ctx, world.beat, world.save.floorLit)
  drawVipCurtain(ctx, vipCurtain, world.save.floorLit)
  drawBouncer(ctx, world.vipOpenedAt, world.beat, world.clock, world.save.floorLit)
  for (const wall of world.walls) drawCrackedWall(ctx, wall, world.clock)
  if (world.save.stash) drawStash(ctx, world.save.stash, world.clock, lookOf(world.save.hasSword))
  for (const particle of world.particles) {
    if (particle.floor !== null) fillRect(ctx, particle.color, particle.x, particle.y, particle.size, 1)
  }
  for (const essence of world.essences) drawEssence(ctx, essence)
  if (world.blast) drawFaithBeam(ctx, world.blast)
  for (const enemy of world.enemies) drawEnemy(ctx, enemy, world.clock, world.beat)
  const drop = world.save.swordDrop
  if (drop) drawDroppedSword(ctx, drop, world.clock)
  drawPlayer(ctx, world.player, world.clock, world.save.hasSword)
  for (const note of world.notes) drawNoteShot(ctx, note)
  drawShockwaves(ctx, world)
  for (const enemy of world.enemies) drawWarningGlow(ctx, enemy)
  for (const smoke of world.smokes) drawSmoke(ctx, smoke)
  for (const particle of world.particles) {
    if (particle.floor === null) fillRect(ctx, particle.color, particle.x, particle.y, 1, 1)
  }
  for (const essence of world.essences) addGlow(ctx, 'rgba(255,200,80,.55)', essence.x, essence.y - 5, 10)
  if (world.blast) drawFaithAura(ctx, world.blast, world.player)
  for (const floater of world.floaters) drawText(ctx, floater.text, floater.x - 3, floater.y - floater.time * 14, '#ffe27a')
  ctx.setTransform(1, 0, 0, 1, 0, 0)
}

function drawBackdrop(ctx: Ctx, scenery: Scenery, view: View): void {
  ctx.drawImage(scenery.sky, 0, view.y, VIEW_WIDTH, VIEW_HEIGHT, 0, 0, VIEW_WIDTH, VIEW_HEIGHT)
  const offset = Math.round(view.x * 0.25) % CITY_WIDTH
  const firstWidth = Math.min(CITY_WIDTH - offset, VIEW_WIDTH)
  ctx.drawImage(scenery.city, offset, view.y, firstWidth, VIEW_HEIGHT, 0, 0, firstWidth, VIEW_HEIGHT)
  if (firstWidth < VIEW_WIDTH) {
    ctx.drawImage(scenery.city, 0, view.y, VIEW_WIDTH - firstWidth, VIEW_HEIGHT, firstWidth, 0, VIEW_WIDTH - firstWidth, VIEW_HEIGHT)
  }
  ctx.drawImage(scenery.world, view.x, view.y, VIEW_WIDTH, VIEW_HEIGHT, 0, 0, VIEW_WIDTH, VIEW_HEIGHT)
}

function drawSignsAndLights(ctx: Ctx, world: World): void {
  const clock = world.clock
  const flicker = Math.floor(clock * 7) % 17 === 0
  drawText(ctx, 'CLUB TROP', 22, 40, '#ffd0e6', 2)
  drawText(ctx, 'I', 22 + 9 * 8, 40, flicker ? '#ffd0e6' : '#5a2a3a', 2)
  drawText(ctx, 'CANA', 22 + 10 * 8, 40, '#ffd0e6', 2)
  addGlow(ctx, 'rgba(255,61,139,.35)', 78, 45, 70, 0.8)
  drawText(ctx, 'BAR', 66 * TILE + 40, 40, '#ffd0e6', 2)
  addGlow(ctx, 'rgba(255,61,139,.3)', 66 * TILE + 52, 44, 30)
  drawMirrorBall(ctx, clock, world.save.floorLit)
  jukeboxes.forEach((box, i) => {
    const color = i <= world.save.checkpoint ? 'rgba(255,170,60,.55)' : 'rgba(255,170,60,.25)'
    addGlow(ctx, color, box.x, box.y - 14, 20 + Math.sin(clock * 4 + i) * 2)
  })
  if (world.save.hordeCleared) {
    fillRect(ctx, '#06030a', exitDoor.x - 9, exitDoor.y - 28, 18, 28)
    addGlow(ctx, 'rgba(140,170,255,.5)', exitDoor.x, exitDoor.y - 14, 26)
  }
}

function drawMirrorBall(ctx: Ctx, clock: number, lit: boolean): void {
  const { x, y } = mirrorBall
  fillRect(ctx, '#5a5a62', x, 0, 1, y - 6)
  fillEllipse(ctx, x, y, 6, 6, '#b8bcc8')
  for (let k = 0; k < 6; k++) {
    const angle = clock * 2 + k
    fillRect(ctx, '#ffffff', x + Math.cos(angle) * 5, y + Math.sin(angle * 1.3) * 5, 1, 1)
  }
  if (!lit) return
  addGlow(ctx, 'rgba(255,255,255,.4)', x, y, 16)
  for (let k = 0; k < 7; k++) {
    const spotX = x + Math.sin(clock * 0.9 + k * 1.7) * 130
    const spotY = 40 + ((k * 37 + clock * 12) % 110)
    addGlow(ctx, ['rgba(255,80,160,.4)', 'rgba(80,200,255,.4)', 'rgba(255,220,80,.4)'][k % 3] ?? 'white', spotX, spotY, 6)
  }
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
      fillRect(ctx, i % 2 ? '#ff9ad0' : '#ffe9f4', wave.x - wave.direction * i, wave.y - 2 - lift, 1, height)
    }
  }
}
