import { addGlow, drawText, fillRect } from '#engine/pixel'
import { DETECT_TIME, type Disguise } from '../disguise'
import type { Player } from '../entities'
import type { Point } from './agent'
import { drawBrackets, drawDataStream, drawRings } from './scanFrame'
import { BEAM, scannerTip } from './scanner'
import { drawXray, STUDENT_HEIGHT } from './xray'

type Ctx = CanvasRenderingContext2D

const ALARM = '#ff3030'
const GLOW = { beam: 'rgba(58,255,122,.4)', alarm: 'rgba(255,48,48,.5)' }
const LOCK_TIME = 0.3
const DOWN_TIME = 0.75
const LINE_HALF = 9
const TRAIL = [0.45, 0.25, 0.12]
const FLICKER = { rate: 14, every: 5 }

const clamp = (value: number) => Math.max(0, Math.min(1, value))

const depthAt = (time: number) => {
  const down = clamp((time - LOCK_TIME) / DOWN_TIME)
  const up = clamp((time - LOCK_TIME - DOWN_TIME) / (DETECT_TIME - LOCK_TIME - DOWN_TIME))

  return down - up
}

export function drawScanBeam(ctx: Ctx, player: Player, disguise: Disguise): void {
  const { x, y, time } = disguise
  const detected = time >= DETECT_TIME
  const color = detected ? ALARM : BEAM
  const lock = clamp(time / LOCK_TIME)
  const lineY = Math.round(y - STUDENT_HEIGHT + depthAt(time) * (STUDENT_HEIGHT - 1))

  drawFan(ctx, scannerTip(player), { x: x + player.facing * 6, y }, color, lock)

  if (detected) {
    if (Math.floor(time * FLICKER.rate) % FLICKER.every) {
      drawXray(ctx, disguise, STUDENT_HEIGHT, true)
    }

    drawRings(ctx, { x, y: y - STUDENT_HEIGHT / 2 }, time - DETECT_TIME, color)
  } else if (time >= LOCK_TIME) {
    drawXray(ctx, disguise, xrayDepth(time), false)

    const direction = time < LOCK_TIME + DOWN_TIME ? -1 : 1

    drawLine(ctx, x, lineY, color, direction)
  }

  const glowColor = detected ? GLOW.alarm : GLOW.beam
  const glowY = detected ? y - STUDENT_HEIGHT / 2 : lineY
  const glowSize = detected ? 16 : 12

  addGlow(ctx, glowColor, x, glowY, glowSize)

  const alarmTime = detected ? time - DETECT_TIME : null

  drawBrackets(ctx, disguise, lock, alarmTime, color)
  drawDataStream(ctx, { x: x + player.facing * 15, y: y - STUDENT_HEIGHT }, time - LOCK_TIME, color)
  drawReadout(ctx, disguise, color, detected)
}

const xrayDepth = (time: number) =>
  Math.round(clamp((time - LOCK_TIME) / DOWN_TIME) * STUDENT_HEIGHT)

function drawFan(ctx: Ctx, tip: Point, target: Point, color: string, open: number): void {
  const facing = Math.sign(target.x - tip.x)
  const length = Math.abs(target.x - tip.x)
  const top = target.y - STUDENT_HEIGHT

  ctx.globalCompositeOperation = 'lighter'

  for (let i = 3; i <= length; i++) {
    const spread = (i / length) * open
    const from = Math.round(tip.y + 1 + (top - tip.y - 1) * spread)
    const to = Math.round(tip.y + 1 + (target.y - tip.y - 1) * spread)
    const left = tip.x + facing * i

    ctx.globalAlpha = 0.13
    fillRect(ctx, color, left, from, 1, to - from)
    ctx.globalAlpha = 0.4
    fillRect(ctx, color, left, from, 1, 1)
    fillRect(ctx, color, left, to - 1, 1, 1)
  }

  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
}

function drawLine(ctx: Ctx, x: number, y: number, color: string, trailSide: number): void {
  ctx.globalCompositeOperation = 'lighter'

  TRAIL.forEach((alpha, i) => {
    ctx.globalAlpha = alpha
    fillRect(ctx, color, x - LINE_HALF + 2, y + trailSide * (i + 1), LINE_HALF * 2 - 4, 1)
  })

  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
  fillRect(ctx, color, x - LINE_HALF, y, LINE_HALF * 2, 1)
  fillRect(ctx, '#e8fff0', x - 5, y, 10, 1)
}

function drawReadout(ctx: Ctx, { x, y, time }: Disguise, color: string, detected: boolean): void {
  if (detected && Math.floor((time - DETECT_TIME) * 6) % 2) {
    return
  }

  const progress = clamp(time / DETECT_TIME)
  const text = detected ? 'AI 99%' : `SCAN ${Math.min(99, Math.round(progress * 99))}%`
  const width = text.length * 4 + 3
  const left = Math.round(x - width / 2)
  const top = y - STUDENT_HEIGHT - 18

  fillRect(ctx, color, left - 1, top - 1, width + 2, 11)
  fillRect(ctx, '#05080a', left, top, width, 9)
  drawText(ctx, text, left + 2, top + 1, color)
  fillRect(ctx, color, left + 1, top + 7, Math.round((width - 2) * progress), 1)
}
