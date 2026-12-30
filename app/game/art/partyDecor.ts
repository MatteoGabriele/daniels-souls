import { noise } from '#engine/math'
import { fillEllipse, fillRect } from '#engine/pixel'
import { denVent } from '../level'
import { drawPineappleProp } from './pineapple'

type Ctx = CanvasRenderingContext2D

const { x: X, y: Y } = denVent
const PAPER = ['#e85a6a', '#f0b040', '#4ab0a0', '#e87aa8', '#f0e0b0']
const paper = (i: number) => PAPER[((i % PAPER.length) + PAPER.length) % PAPER.length] ?? '#e85a6a'

export function drawWallParty(ctx: Ctx): void {
  const posterOffsets = [92, 262, 353]

  for (const dx of posterOffsets) {
    fillRect(ctx, '#040306', X + dx - 3, Y - 5, 7, 5)
    fillRect(ctx, '#040306', X + dx - 2, Y - 6, 5, 1)
  }

  drawBulbLine(ctx)
  drawPennants(ctx)
  drawBalloons(ctx, 286, 82)
  drawBalloons(ctx, 119, 98)

  for (const [dx, long] of [
    [122, 14],
    [283, 20],
    [338, 26],
  ] as const) {
    for (let dy = 0; dy < long; dy++) {
      fillRect(ctx, paper(dx), X + dx + Math.sin(dy * 0.7) * 2, 36 + dy, 2, 1)
    }
  }
}

export function drawLanterns(ctx: Ctx): void {
  drawLantern(ctx, 146, 52, 5, '#f0b040')
  drawLantern(ctx, 188, 49, 4, '#e87aa8')
  drawLantern(ctx, 262, 51, 6, '#4ab0a0')
}

function drawBulbLine(ctx: Ctx): void {
  const hang = (dx: number) => {
    const share = (dx - 98) / 72

    return 44 + Math.abs(Math.sin(share * Math.PI)) * 8
  }

  for (let dx = 98; dx < 340; dx++) {
    fillRect(ctx, '#4a4450', X + dx, hang(dx), 1, 1)
  }

  for (let dy = 0; dy < 34; dy++) {
    fillRect(ctx, '#4a4450', X + 98 - Math.sin(dy * 0.09) * 3, 44 + dy, 1, 1)
  }

  for (let dx = 104; dx < 340; dx += 12) {
    fillRect(ctx, '#5a5460', X + dx, hang(dx) + 1, 2, 3)
  }
}

function drawPennants(ctx: Ctx): void {
  for (let dx = 96; dx < 344; dx++) {
    const top = 38 + Math.abs(Math.sin(((dx - 96) / 41) * Math.PI)) * 5

    fillRect(ctx, '#8a8078', X + dx, top, 1, 1)

    if (dx % 9 === 0) {
      for (let row = 0; row < 6; row++) {
        fillRect(
          ctx,
          paper(dx / 9),
          X + dx + Math.floor(row / 2),
          top + row + 1,
          7 - Math.floor(row / 2) * 2,
          1,
        )
      }
    }
  }
}

function drawLantern(ctx: Ctx, dx: number, y: number, radius: number, color: string): void {
  fillRect(ctx, '#5a5460', X + dx, 36, 1, y - 36 - radius)
  fillEllipse(ctx, X + dx, y, radius, radius - 1, color)

  const foldRows = [-2, 1]

  for (const dy of foldRows) {
    fillRect(ctx, 'rgba(0,0,0,.22)', X + dx - radius + 1, y + dy, radius * 2 - 1, 1)
  }

  fillRect(ctx, '#e8d0a0', X + dx - 2, y - radius, 5, 1)
}

function drawBalloons(ctx: Ctx, dx: number, y: number): void {
  for (const [ox, oy, i] of [
    [-5, 1, 0],
    [4, 0, 1],
    [0, -6, 2],
    [-1, 6, 3],
    [8, 7, 4],
  ] as const) {
    for (let step = 0; step < 14; step++) {
      fillRect(ctx, '#7a7470', X + dx + ox * (1 - step / 14), y + oy + 4 + step, 1, 1)
    }

    const balloonHeight = i % 2 ? 4 : 5

    fillEllipse(ctx, X + dx + ox, y + oy, 4, balloonHeight, paper(i))
    fillRect(ctx, '#fff4e8', X + dx + ox - 2, y + oy - 2, 1, 2)
  }
}

function drawUmbrella(ctx: Ctx, dx: number): void {
  fillRect(ctx, '#d8d0c0', X + dx, Y - 52, 1, 40)

  for (let row = 0; row < 9; row++) {
    const half = Math.round(Math.sqrt((row + 1) / 9) * 21)

    for (let ox = -half; ox <= half; ox++) {
      const isCream = Boolean(Math.floor((ox / half) * 3.5 + 20) % 2)
      const stripeColor = isCream ? '#f4e8cc' : '#e85a6a'

      fillRect(ctx, stripeColor, X + dx + ox, Y - 60 + row, 1, 1)
    }
  }
}

function drawSurfboard(ctx: Ctx, dx: number): void {
  for (let row = 0; row < 48; row++) {
    const half = Math.round(Math.sin(((row + 2) / 51) * Math.PI) ** 0.6 * 4)
    const left = X + dx - half + Math.floor(row / 12)

    fillRect(ctx, '#4ab0a0', left, Y - 48 + row, half * 2 + 1, 1)

    const boardColor = row % 16 < 4 ? '#f0b040' : '#f4e8cc'

    fillRect(ctx, boardColor, left + half, Y - 48 + row, 1, 1)
  }
}

export function drawPalm(ctx: Ctx, x: number, height: number): void {
  for (let dy = 0; dy < height; dy++) {
    const trunkColor = dy % 4 ? '#8a6240' : '#5a3e28'

    fillRect(ctx, trunkColor, x + Math.sin((dy / height) * 2) * 3, Y - 7 - dy, 3, 1)
  }

  const top = { x: x + 3, y: Y - 7 - height }

  for (const [dx, dy] of [
    [-1, -0.2],
    [-0.8, -0.8],
    [-0.2, -1],
    [0.5, -0.9],
    [1, -0.4],
    [0.9, 0.2],
    [-0.8, 0.3],
  ] as const) {
    for (let step = 0; step < 15; step++) {
      const droop = (step / 14) ** 2 * 11
      const leafColor = step > 10 ? '#8a7a3a' : '#5a8a48'
      const leafTone = step % 4 === 3 ? '#b0a050' : leafColor
      const leafHeight = step < 11 ? 2 : 1

      fillRect(ctx, leafTone, top.x + dx * step, top.y + dy * step * 0.8 + droop, 2, leafHeight)
    }
  }

  fillRect(ctx, '#b85a3a', x - 3, Y - 7, 10, 7)
  fillRect(ctx, '#d8784a', x - 4, Y - 8, 12, 2)
}

export function drawFloorParty(ctx: Ctx): void {
  drawSurfboard(ctx, 224)
  drawUmbrella(ctx, 284)

  const stoolOffsets = [102, 138, 236]

  for (const dx of stoolOffsets) {
    fillRect(ctx, '#4a3424', X + dx - 4, Y - 2, 9, 2)
    drawPineappleProp(ctx, X + dx, Y - 2)
  }

  for (let row = 0; row < 6; row++) {
    const boardColor = row % 2 ? '#f0e0b0' : '#4ab0a0'

    fillRect(
      ctx,
      boardColor,
      X + 236 - Math.floor(row / 2),
      Y - 33 + row,
      1 + Math.floor(row / 2) * 2,
      1,
    )
  }

  drawTable(ctx)
  drawDeflatedRing(ctx)

  for (let i = 0; i < 330; i++) {
    const dx = 46 + noise(i * 3.1) * 312

    const confettiWidth = noise(i) > 0.6 ? 2 : 1

    const confettiY = Y + Math.floor(noise(i * 7.7) * 9)

    fillRect(ctx, paper(i), X + dx, confettiY, confettiWidth, 1)
  }

  for (const [dx, lying] of [
    [94, 1],
    [147, 0],
    [168, 1],
    [188, 1],
    [247, 0],
    [299, 1],
    [338, 1],
  ] as const) {
    const cupHeight = lying ? 3 : 5
    const cupWidth = lying ? 5 : 3

    fillRect(ctx, '#c83a3a', X + dx, Y - cupHeight, cupWidth, cupHeight)

    const rimWidth = lying ? 1 : 3
    const rimHeight = lying ? 3 : 1

    fillRect(ctx, '#f0e8e0', X + dx, Y - cupHeight, rimWidth, rimHeight)
  }
}

function drawTable(ctx: Ctx): void {
  const left = X + 268

  const legOffsets = [2, 28]

  for (const dx of legOffsets) {
    fillRect(ctx, '#6a6870', left + dx, Y - 12, 1, 12)
  }

  fillRect(ctx, '#e8dcc0', left, Y - 14, 32, 2)

  for (let dx = 0; dx < 32; dx++) {
    const clothColor = dx % 8 < 4 ? '#d85a6a' : '#e8dcc0'

    fillRect(ctx, clothColor, left + dx, Y - 12, 1, 4 + Math.round(Math.sin(dx * 0.8)))
  }

  fillRect(ctx, '#b8a890', left + 4, Y - 19, 11, 5)
  fillRect(ctx, '#e0c8b0', left + 4, Y - 20, 8, 1)
  fillRect(ctx, '#6a4a3a', left + 12, Y - 19, 3, 5)
  fillRect(ctx, '#4ab0a0', left + 7, Y - 23, 1, 3)
  fillRect(ctx, '#d8d0c0', left + 19, Y - 15, 6, 1)
  fillRect(ctx, '#c83a3a', left + 27, Y - 18, 3, 4)

  const crumbOffsets = [8, 10, 13, 15]

  for (const dx of crumbOffsets) {
    fillRect(ctx, '#c8a880', left + dx, Y - 1, 1, 1)
  }
}

function drawDeflatedRing(ctx: Ctx): void {
  const x = X + 256

  fillEllipse(ctx, x, Y - 2, 9, 2, '#e87aa8')
  fillEllipse(ctx, x + 1, Y - 3, 5, 1, '#a84a78')

  for (const [dx, dy] of [
    [-8, -4],
    [-9, -5],
    [-10, -6],
    [-11, -6],
    [-12, -5],
    [-13, -4],
  ] as const) {
    fillRect(ctx, '#e87aa8', x + dx, Y + dy, 2, 2)
  }

  fillRect(ctx, '#2a1a20', x - 14, Y - 3, 2, 2)
}
