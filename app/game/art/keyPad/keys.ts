import { noise } from '#engine/math'
import { context2d, drawText, fillRect, mixColor } from '#engine/pixel'
import type { PadKey } from './layout'
import { drawScratch, speckle } from './marks'

type Ctx = CanvasRenderingContext2D

const PLASTIC = {
  top: '#dcd8c8',
  bottom: '#bfb9a6',
  light: '#f4f1e4',
  side: '#9a937f',
  lip: '#77705e',
  polish: '#efe6c4',
}

const INK = '#23252c'
const DIGIT = { scale: 3, width: 9, height: 15 }
const LETTER = { scale: 2, step: 8, top: 23 }
const LIP = 5

export function drawKey(ctx: Ctx, key: PadKey, seed: number): void {
  drawCap(ctx, key)
  drawDirt(ctx, key, seed)
  drawPolish(ctx, key)
  drawPrint(ctx, key, seed)

  if (key.id === '5') {
    drawBump(ctx, key)
  }

  if (key.id === '3') {
    drawBrokenCorner(ctx, key)
  }

  if (key.id === '9') {
    drawScratch(ctx, key.x + 5, key.y + 32, 42, -0.42, '#f7f4e8', '#8d8672')
  }

  if (key.id === '1') {
    drawScratch(ctx, key.x + 8, key.y + 7, 17, 0.7, '#f7f4e8', '#968f7b')
  }

  if (key.id === '0') {
    drawScratch(ctx, key.x + 26, key.y + 27, 22, 0.15, '#f7f4e8', '#968f7b')
  }
}

/** Returns the inset of a row, so that the cap has round corners. */
function insetAt(row: number, height: number): number {
  const fromEdge = Math.min(row, height - 1 - row)

  return Math.max(0, 2 - fromEdge)
}

function drawCap(ctx: Ctx, { x, y, width, height }: PadKey): void {
  const face = height - LIP

  for (let row = 0; row < height; row++) {
    const inset = insetAt(row, height)
    const color = row >= face ? PLASTIC.lip : mixColor(PLASTIC.top, PLASTIC.bottom, row / face)

    fillRect(ctx, color, x + inset, y + row, width - inset * 2, 1)
  }

  fillRect(ctx, PLASTIC.light, x + 2, y, width - 4, 2)
  fillRect(ctx, PLASTIC.light, x, y + 2, 2, face - 3)
  fillRect(ctx, PLASTIC.side, x + width - 2, y + 2, 2, face - 2)
  fillRect(ctx, PLASTIC.side, x + 1, y + face - 2, width - 2, 2)
  fillRect(ctx, 'rgba(70,60,40,.14)', x + 5, y + 5, width - 10, 1)
  fillRect(ctx, 'rgba(70,60,40,.14)', x + 5, y + 5, 1, face - 11)
  fillRect(ctx, 'rgba(255,255,255,.3)', x + 6, y + face - 6, width - 11, 1)
}

function drawDirt(ctx: Ctx, { x, y, width, height }: PadKey, seed: number): void {
  const face = height - LIP

  speckle(
    ctx,
    { x: x + 2, y: y + 3, width: width - 5, height: face - 6 },
    26,
    'rgba(92,74,44,.2)',
    seed * 13 + 5,
  )

  speckle(
    ctx,
    { x: x + 2, y: y + face - 6, width: width - 5, height: 5 },
    34,
    'rgba(72,54,30,.34)',
    seed * 7 + 2,
  )

  speckle(
    ctx,
    { x: x + 2, y: y + 3, width: 5, height: face - 6 },
    14,
    'rgba(72,54,30,.3)',
    seed * 5 + 3,
  )
}

function drawPolish(ctx: Ctx, { x, y, width, wear }: PadKey): void {
  if (wear < 0.25) {
    return
  }

  ctx.globalAlpha = wear

  for (let row = -15; row <= 15; row++) {
    for (let col = -24; col < 24; col++) {
      const reach = Math.hypot(row / 16, col / 25)

      if (reach + noise(row * 31 + col * 7 + wear) * 0.7 < 1) {
        fillRect(ctx, PLASTIC.polish, x + width / 2 + col, y + 18 + row, 1, 1)
      }
    }
  }

  ctx.globalAlpha = 1
}

function drawPrint(
  ctx: Ctx,
  { x, y, width, height, id, letters, wear }: PadKey,
  seed: number,
): void {
  const canvas = document.createElement('canvas')

  Object.assign(canvas, { width, height })

  const print = context2d(canvas)
  let top: number

  if (letters) {
    top = 5
  } else {
    top = (height - LIP - DIGIT.height) / 2
  }

  drawText(print, id, Math.floor((width - DIGIT.width) / 2), top, INK, DIGIT.scale)

  drawText(
    print,
    letters,
    (width - letters.length * LETTER.step + 2) / 2,
    LETTER.top,
    '#4a4a4c',
    LETTER.scale,
  )

  rubOff(print, width, height, wear, seed)
  ctx.globalAlpha = 1 - wear * 0.45
  ctx.drawImage(canvas, x, y)
  ctx.globalAlpha = 1
}

function rubOff(print: Ctx, width: number, height: number, wear: number, seed: number): void {
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const patchCol = Math.floor(x / 3)
      const patchRow = Math.floor(y / 3)
      const patch = noise(patchCol * 3.1 + patchRow * 17.7 + seed * 41)
      const grain = noise(x * 1.7 + y * 23.3 + seed * 11)

      if (patch * 0.65 + grain * 0.35 < wear * 0.85) {
        print.clearRect(x, y, 1, 1)
      }
    }
  }
}

function drawBump(ctx: Ctx, { x, y, width }: PadKey): void {
  fillRect(ctx, PLASTIC.light, x + width / 2 - 13, y + 18, 3, 1)
  fillRect(ctx, PLASTIC.side, x + width / 2 - 13, y + 19, 3, 1)
}

function drawBrokenCorner(ctx: Ctx, { x, y, width }: PadKey): void {
  for (let row = 0; row < 8; row++) {
    const missing = 8 - row - Math.floor(noise(row + 2) * 2)

    if (missing <= 0) {
      continue
    }

    fillRect(ctx, '#15171d', x + width - missing, y + row, missing, 1)
    fillRect(ctx, '#8a836f', x + width - missing - 1, y + row, 2, 1)
  }
}
