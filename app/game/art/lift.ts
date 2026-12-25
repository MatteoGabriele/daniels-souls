import type { Player } from '../entities'
import { archiveLift, liftSpot, type Point } from '../level'
import { addGlow, fillEllipse, fillRect } from '../pixel'
import { liftOpening } from '../liftShut'
import { drawDaniel, LOOK_COLORS, type Look } from '../sprites'
import { TEAR, tearTime } from '../tape'
import type { World } from '../world'
import { LIFT } from './doorways'

type Ctx = CanvasRenderingContext2D

const { x, y } = liftSpot
const SWING_TIME = 0.25
const TAPE = { bright: '#ffd21a', dark: '#1c1a1e', shade: '#b88a10' }

interface Strip {
  from: Point
  to: Point
}

const STRIPS: Strip[] = [
  { from: { x: x - 17, y: y - 18 }, to: { x: x + 16, y: y - 16 } },
  { from: { x: x + 16, y: y - 31 }, to: { x: x - 17, y: y - 5 } },
  { from: { x: x - 17, y: y - 31 }, to: { x: x + 16, y: y - 5 } },
]

export function drawLift(ctx: Ctx, world: World): void {
  drawArchiveLift(ctx, liftOpening(world))
  const tear = tearTime(world) ?? 0
  const opening = world.save.liftOpen ? 1 : Math.max(0, (tear - TEAR.doors) / (TEAR.end - TEAR.doors))
  drawDoors(ctx, liftSpot, opening)
  const flickers = Math.floor(world.clock * 2) % 5 === 0
  if (world.save.liftOpen || !flickers) drawLamp(ctx, liftSpot, world.save.liftOpen)
  if (world.save.liftOpen) drawTornTape(ctx)
  else STRIPS.forEach((strip, i) => drawStrip(ctx, strip, tear - (TEAR.rips[i] ?? 0)))
}

function drawArchiveLift(ctx: Ctx, opening: number): void {
  drawDoors(ctx, archiveLift, opening)
  if (opening === 0) fillRect(ctx, '#22252e', archiveLift.x - 1, archiveLift.y - LIFT.height, 2, LIFT.height)
  drawLamp(ctx, archiveLift, opening > 0)
}

function drawLamp(ctx: Ctx, { x, y }: Point, open: boolean): void {
  const top = y - LIFT.height - 7
  fillRect(ctx, open ? '#3aff8a' : '#ff4a3a', x - 1, top, 3, 2)
  addGlow(ctx, open ? 'rgba(60,255,140,.45)' : 'rgba(255,70,50,.45)', x, top + 1, 8, 0.8)
}

function drawDoors(ctx: Ctx, { x, y }: Point, opening: number): void {
  const top = y - LIFT.height
  const width = Math.round((LIFT.door - 1) * (1 - opening))
  addGlow(ctx, 'rgba(255,210,120,.4)', x, y - 14, 10 + opening * 12, 0.6)
  if (width <= 0) return
  fillRect(ctx, '#4a505c', x - LIFT.door, top, width, LIFT.height)
  fillRect(ctx, '#424854', x + LIFT.door - width, top, width, LIFT.height)
  fillRect(ctx, '#6a7080', x - LIFT.door, top, 1, LIFT.height)
}

function drawStrip(ctx: Ctx, { from, to }: Strip, sinceRip: number): void {
  const swing = Math.min(1, Math.max(0, sinceRip / SWING_TIME)) ** 2
  const hang = { x: from.x + Math.sign(to.x - from.x) * 2, y: y - 1 }
  drawTape(ctx, from, { x: to.x + (hang.x - to.x) * swing, y: to.y + (hang.y - to.y) * swing })
}

function drawTape(ctx: Ctx, from: Point, to: Point): void {
  const steps = Math.max(1, Math.round(Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y))))
  for (let i = 0; i <= steps; i++) {
    const px = from.x + ((to.x - from.x) * i) / steps
    const py = from.y + ((to.y - from.y) * i) / steps
    const striped = i % 7 > 4
    fillRect(ctx, striped ? TAPE.dark : TAPE.bright, px, py, 1, 3)
    if (!striped) fillRect(ctx, TAPE.shade, px, py + 2, 1, 1)
  }
}

function drawTornTape(ctx: Ctx): void {
  drawTape(ctx, { x: x - 23, y: y - 3 }, { x: x - 14, y: y - 2 })
  drawTape(ctx, { x: x + 15, y: y - 2 }, { x: x + 22, y: y - 3 })
  drawTape(ctx, { x: x - 16, y: y - 31 }, { x: x - 15, y: y - 23 })
}

export function drawTapeTear(ctx: Ctx, player: Player, look: Look, time: number): void {
  const lastRip = TEAR.rips.findLast((rip) => time >= rip)
  const pulling = lastRip !== undefined && time - lastRip < 0.13
  const reaching = time < TEAR.doors - 0.1
  fillEllipse(ctx, player.x, player.y, 5, 1, 'rgba(0,0,0,.35)')
  drawDaniel(ctx, {
    x: player.x, y: player.y, facing: player.facing, legs: reaching ? 'stance' : 'stand',
    arm: pulling ? 'hook' : reaching ? 'raise' : 'rest', strike: pulling ? 'load' : 'hit', look, palette: LOOK_COLORS[look],
  })
}
