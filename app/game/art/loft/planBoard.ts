import { addGlow, drawSprite, drawText, fillRect, type SpriteRows } from '#engine/pixel'
import { BOARD } from './living/layout'
import { plotWorld } from './worldPlot'

type Ctx = CanvasRenderingContext2D
type Pin = readonly [number, number]

const MAP = { x: 17, y: 12, width: 50, height: 27 }
const PAPER = '#e8dcc0'
const INK = '#5a2018'
const STRING = '#e03a30'

const CRAB: SpriteRows = [
  'r.......r',
  'rr.w.w.rr',
  '.r.k.k.r.',
  '..rrrrr..',
  '.rrrrrrr.',
  '..rrrrr..',
  '.r.r.r.r.',
]

const CRAB_COLORS = { r: '#e8602c', w: '#ffffff', k: '#1a1010' }

const STEPS = [
  { text: 'FAST', x: 3 },
  { text: 'FASTER', x: 29 },
  { text: 'RUST', x: 63 },
] as const

const STRINGS: [Pin, Pin][] = [
  [
    [8, 13],
    [27, 18],
  ],
  [
    [27, 18],
    [41, 19],
  ],
  [
    [41, 19],
    [54, 17],
  ],
  [
    [54, 17],
    [75, 13],
  ],
  [
    [41, 19],
    [43, 31],
  ],
  [
    [20, 45],
    [28, 45],
  ],
  [
    [54, 45],
    [62, 45],
  ],
]

export function drawPlanBoard(ctx: Ctx): void {
  const { x, y, width, height } = BOARD

  ctx.save()
  ctx.translate(x, y)
  fillRect(ctx, 'rgba(0,0,0,.4)', 1, 2, width, height)
  fillRect(ctx, '#5a3e28', 0, 0, width, height)
  fillRect(ctx, '#9a7450', 0, 0, width, 1)
  fillRect(ctx, '#a8784c', 1, 1, width - 2, height - 2)

  for (let row = 2; row < height - 2; row += 3) {
    for (let dx = 2 + ((row * 5) % 7); dx < width - 3; dx += 7) {
      fillRect(ctx, '#946640', dx, row, 1, 1)
    }
  }

  drawPaper(ctx, 6, 2, 71, 7, PAPER)
  drawText(ctx, 'MAKE THE WEB FAST', 8, 3, INK)
  drawMap(ctx)
  drawPhoto(ctx, 2, 13)
  fillRect(ctx, '#ffd040', 6, 14, 5, 1)
  drawPhoto(ctx, 69, 13)
  fillRect(ctx, '#0c0c12', 72, 16, 7, 2)
  drawNote(ctx, 3, 30, '#f0d860')
  drawNote(ctx, 70, 30, '#a8d8e8')

  for (const { text, x: left } of STEPS) {
    drawPaper(ctx, left, 42, text.length * 4 + 1, 7, '#f4ecd8')
    drawText(ctx, text, left + 1, 43, INK)
  }

  for (const [from, to] of STRINGS) {
    drawString(ctx, from, to)
  }

  ctx.restore()
}

function drawPaper(
  ctx: Ctx,
  x: number,
  y: number,
  width: number,
  height: number,
  color: string,
): void {
  fillRect(ctx, 'rgba(40,20,10,.45)', x + 1, y + 1, width, height)
  fillRect(ctx, color, x, y, width, height)
}

function drawMap(ctx: Ctx): void {
  const { x, y, width, height } = MAP

  drawPaper(ctx, x - 1, y - 1, width + 2, height + 2, '#bcd0d4')

  for (const pixel of plotWorld(width, height)) {
    const pixelColor = pixel.isTaken ? '#e0602c' : '#8a9484'

    fillRect(ctx, pixelColor, x + pixel.x, y + pixel.y, 1, 1)
  }
}

function drawPhoto(ctx: Ctx, x: number, y: number): void {
  drawPaper(ctx, x, y, 13, 13, '#f4f0e4')
  fillRect(ctx, '#38485c', x + 1, y + 1, 11, 10)
  drawSprite(ctx, CRAB, CRAB_COLORS, x + 2, y + 2)
}

function drawNote(ctx: Ctx, x: number, y: number, color: string): void {
  drawPaper(ctx, x, y, 10, 8, color)

  for (const [dy, length] of [
    [2, 7],
    [4, 5],
    [6, 6],
  ] as const) {
    fillRect(ctx, INK, x + 1, y + dy, length, 1)
  }
}

function drawString(ctx: Ctx, [ax, ay]: Pin, [bx, by]: Pin): void {
  const steps = Math.max(Math.abs(bx - ax), Math.abs(by - ay))

  for (let i = 0; i <= steps; i++) {
    fillRect(ctx, STRING, ax + ((bx - ax) * i) / steps, ay + ((by - ay) * i) / steps, 1, 1)
  }

  for (const [px, py] of [
    [ax, ay],
    [bx, by],
  ] as const) {
    fillRect(ctx, '#ffb0a0', px, py, 1, 1)
  }
}

const STROLL = { from: 6, to: 74, speed: 4, rest: 5 }

export function drawBoardLife(ctx: Ctx, clock: number): void {
  const { x, y } = BOARD

  const lampOffsets = [20, 64]

  for (const dx of lampOffsets) {
    fillRect(ctx, '#5a6272', x + dx - 5, y - 6, 10, 1)
    fillRect(ctx, '#ffe8b8', x + dx - 4, y - 5, 8, 1)
    addGlow(ctx, 'rgba(255,200,130,.3)', x + dx, y, 20, 0.4)
  }

  drawVisitor(ctx, clock)
}

function drawVisitor(ctx: Ctx, clock: number): void {
  const walk = (STROLL.to - STROLL.from) / STROLL.speed
  const time = clock % ((walk + STROLL.rest) * 2)
  const isBack = time >= walk + STROLL.rest
  const walkTime = isBack ? time - walk - STROLL.rest : time
  const share = Math.min(1, walkTime / walk)
  const at = isBack ? 1 - share : share
  const left = Math.round(BOARD.x + STROLL.from + (STROLL.to - STROLL.from) * at)
  const top = BOARD.y - 2
  const isWaving = share === 1 && Math.floor(clock * 4) % 2 === 1

  fillRect(ctx, '#ff7438', left, top + 1, 3, 1)
  fillRect(ctx, '#ff7438', left - 1, top - Number(isWaving), 1, 1)
  fillRect(ctx, '#ff7438', left + 3, top, 1, 1)
}
