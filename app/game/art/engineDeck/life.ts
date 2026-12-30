import { noise } from '#engine/math'
import { addGlow, fillEllipse, fillRect, mixColor } from '#engine/pixel'
import { SERVICE_BELT } from '../../belts'
import { createCanvas } from '../backdrop'
import { drawBeltLife } from '../belt'
import { ROOM } from '../serviceLayout'
import { drawConsoleLife } from './consoleLife'
import { drawFanBracket } from './fan'
import { bakeFanFrames, FRAMES } from './fanBlades'
import { BEACON, FAN, NOTICE_LAMP, TUBE_LAMP } from './layout'
import { drawNoticeLamp } from './notice'
import { drawSmallThingsLife } from './smallThingsLife'
import { bakeSoftBeam, drawSoftBeam } from './softBeam'
import { viewport } from '../../viewport'

type Ctx = CanvasRenderingContext2D

const BLADE_TIME = 2.4
const STEAM = { x: ROOM.left + 178, y: 58, puffs: 6 }
const DUST = { left: ROOM.left + 130, top: 60, width: 160, height: 90, count: 14 }
const FAN_LEFT = FAN.x - FAN.radius
const FAN_TOP = FAN.y - FAN.radius

const bakeAssets = () => ({
  frames: bakeFanFrames(),
  bracket: bakeBracket(),
  shaft: bakeSoftBeam({
    height: 96,
    from: 26,
    to: 48,
    color: '130,214,236',
    power: 0.2,
    lean: -34,
  }),
  tube: bakeSoftBeam({ height: 96, from: 5, to: 30, color: '170,214,226', power: 0.13 }),
  notice: bakeSoftBeam({ height: 74, from: 8, to: 30, color: '255,200,120', power: 0.1 }),
})

let assets: ReturnType<typeof bakeAssets> | undefined

function bakeBracket(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(FAN.radius * 2 + 1, FAN.radius * 2 + 1)

  ctx.translate(-FAN_LEFT, -FAN_TOP)
  drawFanBracket(ctx)

  return canvas
}

export function drawEngineDeckLife(ctx: Ctx, clock: number, viewX: number): void {
  if (viewX + viewport.width < ROOM.left || viewX > ROOM.right) {
    return
  }

  assets ??= bakeAssets()

  const { frames, bracket, shaft, tube, notice } = assets
  const pass = (clock / BLADE_TIME) % 1
  const frame = frames[Math.floor(pass * FRAMES)]

  addGlow(ctx, 'rgba(110,200,226,.4)', FAN.x, FAN.y, 62, 0.5)

  if (frame) {
    ctx.drawImage(frame, FAN_LEFT, FAN_TOP)
  }

  ctx.drawImage(bracket, FAN_LEFT, FAN_TOP)
  drawSoftBeam(ctx, shaft, FAN.x, 72, 0.7 + 0.3 * Math.sin(pass * Math.PI * 2))
  drawTubeLamp(ctx, tube)
  drawBeacon(ctx, clock)
  drawNoticeLamp(ctx)
  drawSoftBeam(ctx, notice, NOTICE_LAMP.x, NOTICE_LAMP.y + 3)
  drawConsoleLife(ctx, clock)
  drawSmallThingsLife(ctx, clock)
  drawBeltLife(ctx, SERVICE_BELT, clock)
  drawSteam(ctx, clock)
  drawDust(ctx, clock)
}

function drawTubeLamp(ctx: Ctx, beam: HTMLCanvasElement): void {
  const { x, y } = TUBE_LAMP

  fillRect(ctx, '#1c242a', x - 9, y, 19, 3)
  fillRect(ctx, '#dff6f8', x - 7, y + 3, 15, 1)
  addGlow(ctx, 'rgba(150,220,230,.4)', x, y + 5, 18, 0.8)
  drawSoftBeam(ctx, beam, x, y + 4)
}

function drawBeacon(ctx: Ctx, clock: number): void {
  const { x, y } = BEACON
  const power = Math.max(0, Math.sin(clock * 3.2))

  fillRect(ctx, mixColor('#7a3a10', '#ffd080', Math.round(power * 8) / 8), x - 2, y, 5, 3)
  addGlow(ctx, 'rgba(255,140,40,.5)', x, y + 2, 24, 0.25 + power * 0.6)
}

function drawSteam(ctx: Ctx, clock: number): void {
  for (let i = 0; i < STEAM.puffs; i++) {
    const age = (clock * 0.35 + i / STEAM.puffs) % 1

    ctx.globalAlpha = 0.16 * (1 - age)

    fillEllipse(
      ctx,
      STEAM.x + age * 14 + Math.sin(clock + i) * 2,
      STEAM.y + age * 16,
      2 + age * 6,
      1 + age * 4,
      '#b8d0d8',
    )
  }

  ctx.globalAlpha = 1
}

function drawDust(ctx: Ctx, clock: number): void {
  const { left, top, width, height, count } = DUST

  for (let i = 0; i < count; i++) {
    const age = (clock * (0.03 + noise(i) * 0.03) + noise(i + 7)) % 1

    ctx.globalAlpha = Math.sin(age * Math.PI) * 0.5

    const drift = Math.sin(clock * 0.4 + i) * 6
    const x = left + noise(i + 3) * width + drift
    const lift = noise(i + 11) * height * 0.2
    const y = top + height * (1 - age * 0.8) - lift

    fillRect(ctx, '#c0ecf4', x, y, 1, 1)
  }

  ctx.globalAlpha = 1
}
