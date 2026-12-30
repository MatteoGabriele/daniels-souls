import { fillRect } from '#engine/pixel'
import type { Disguise } from '../disguise'
import { drawFigure, type Outfit } from './student'

type Ctx = CanvasRenderingContext2D

interface XrayColors {
  outfit: Outfit
  wire: string
}

export const STUDENT_HEIGHT = 18

const GREEN: XrayColors = {
  outfit: {
    h: '#0a3420',
    s: '#0f4a2c',
    e: '#ff4a4a',
    o: '#0a3420',
    b: '#06180f',
    j: '#08281a',
    J: '#06180f',
    d: '#08281a',
    p: '#08281a',
    P: '#06180f',
    w: '#0f4a2c',
  },
  wire: '#3aff7a',
}

const RED: XrayColors = {
  outfit: {
    h: '#4a0e10',
    s: '#6a1416',
    e: '#ffe0d0',
    o: '#4a0e10',
    b: '#200608',
    j: '#360a0c',
    J: '#200608',
    d: '#360a0c',
    p: '#360a0c',
    P: '#200608',
    w: '#6a1416',
  },
  wire: '#ff5a4a',
}

const WIRES = [
  [0, 5, 1, 9],
  [-3, 7, 7, 1],
  [-3, 8, 1, 3],
  [3, 8, 1, 3],
  [-2, 13, 5, 1],
  [-2, 14, 1, 3],
  [2, 14, 1, 3],
  [-1, 1, 3, 1],
] as const

const CHIP = { y: 9, rate: 8 }

export function drawXray(ctx: Ctx, disguise: Disguise, depth: number, alarm: boolean): void {
  if (depth <= 0) {
    return
  }

  const { x, y, facing, time } = disguise
  const { outfit, wire } = alarm ? RED : GREEN
  const top = y - STUDENT_HEIGHT

  ctx.save()
  ctx.beginPath()
  ctx.rect(x - 12, top - 1, 24, depth + 1)
  ctx.clip()
  drawFigure(ctx, { x, y, facing, step: 'stand', arms: 'still' }, outfit)

  for (const [left, down, width, height] of WIRES) {
    fillRect(ctx, wire, x + left, top + down, width, height)
  }

  fillRect(ctx, '#05080a', x - 2, top + CHIP.y - 1, 5, 4)
  fillRect(ctx, wire, x - 1, top + CHIP.y, 3, 2)

  const chipColor = Math.floor(time * CHIP.rate) % 2 ? '#ffffff' : '#ff3030'

  fillRect(ctx, chipColor, x, top + CHIP.y, 1, 1)
  ctx.restore()
}
