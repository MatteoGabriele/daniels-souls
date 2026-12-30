import { noise } from '#engine/math'
import { addGlow, fillRect } from '#engine/pixel'
import { wallPad } from '../../level'
import { isPadOpen } from '../../wallPad'
import type { World } from '../../world'
import { chairOffset } from '../../adminChair'
import { bookTime, isPadBare } from '../../bookcase'
import { drawBookScene } from './bookcase'
import { drawChair } from './desk'
import { CHAIR_X, LEFT, RACK, SCREENS } from './layout'
import { drawShaded } from './shaded'

type Ctx = CanvasRenderingContext2D

const INSIDE = { width: 14, height: 8 }
const HOT = '#ffb45a'
const OPEN = '#5affa0'
const BLINK = { every: 1, lit: 0.25 }

export function drawCornerLife(ctx: Ctx, world: World): void {
  const { clock } = world

  ctx.save()
  ctx.translate(LEFT, 0)

  const [load, log] = SCREENS

  for (const { x, y } of SCREENS) {
    fillRect(ctx, '#06121a', x + 1, y + 1, INSIDE.width, INSIDE.height)
    addGlow(ctx, 'rgba(80,180,220,.28)', x + 8, y + 5, 16, 0.7)
  }

  drawLoad(ctx, load.x, load.y, clock)
  drawLog(ctx, log.x, log.y, clock)
  drawRackLights(ctx, clock)
  ctx.restore()
  drawWallPad(ctx, world)
  ctx.save()
  ctx.translate(LEFT, 0)

  const chairX = CHAIR_X + Math.round(chairOffset(world.chair))

  drawShaded(ctx, (layer) => drawChair(layer, chairX))
  drawBookScene(ctx, bookTime(world))
  ctx.restore()
}

function drawLoad(ctx: Ctx, x: number, y: number, clock: number): void {
  for (let i = 0; i < 6; i++) {
    const height = 1 + Math.floor(noise(i * 3 + Math.floor(clock * 1.5)) * 6)

    const barColor = i === 4 ? '#d08a3a' : '#4a9ab0'

    fillRect(ctx, barColor, x + 2 + i * 2, y + 9 - height, 1, height)
  }
}

function drawLog(ctx: Ctx, x: number, y: number, clock: number): void {
  for (let i = 0; i < 3; i++) {
    const lineColor = i === 2 ? '#d08a3a' : '#5ab0c4'

    const page = Math.floor(clock * 0.7)
    const lineLength = 3 + ((i * 5 + page) % 8)

    fillRect(ctx, lineColor, x + 3, y + 3 + i * 2, lineLength, 1)
  }
}

function drawRackLights(ctx: Ctx, clock: number): void {
  for (let row = 0; row < 5; row++) {
    for (let i = 0; i < 3; i++) {
      if (noise(row * 9 + i * 4 + Math.floor(clock * 4)) > 0.4) {
        const isHot = i === 2 && row === 3
        const color = isHot ? HOT : '#5ad0e0'

        fillRect(ctx, color, RACK.left + 4 + i * 2, RACK.top + 5 + row * 4, 1, 1)
      }
    }
  }
}

function drawWallPad(ctx: Ctx, world: World): void {
  const { x, y } = wallPad
  const isDone = world.save.ladderDown

  fillRect(ctx, '#14171d', x - 1, y - 1, 5, 6)

  if (!isPadOpen(world) && !isDone) {
    fillRect(ctx, '#7a8292', x, y, 3, 4)
    fillRect(ctx, '#98a0b0', x, y, 3, 1)

    if (isPadBare(world)) {
      drawPadBlink(ctx, world.clock)
    }

    return
  }

  const light = isDone ? OPEN : HOT

  fillRect(ctx, '#b0b7c4', x, y, 3, 4)
  fillRect(ctx, light, x, y, 3, 1)

  for (const [dx, dy] of [
    [0, 2],
    [2, 2],
    [1, 3],
  ] as const) {
    fillRect(ctx, '#5a6170', x + dx, y + dy, 1, 1)
  }

  fillRect(ctx, '#8a93a4', x, y - 2, 3, 1)

  const padGlow = isDone ? 'rgba(80,255,160,.3)' : 'rgba(255,170,80,.3)'

  addGlow(ctx, padGlow, x + 1, y + 1, 6, 0.8)
}

function drawPadBlink(ctx: Ctx, clock: number): void {
  if (clock % BLINK.every > BLINK.lit) {
    return
  }

  const { x, y } = wallPad

  fillRect(ctx, HOT, x + 1, y + 1, 1, 1)
  addGlow(ctx, 'rgba(255,170,80,.2)', x + 1, y + 1, 4, 0.6)
}
