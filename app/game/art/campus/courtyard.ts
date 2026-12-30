import { closeTone, layCourses } from '#engine/materials'
import { noise } from '#engine/math'
import { addGlow, fillEllipse, fillRect } from '#engine/pixel'
import { FLOOR, SCULPTURE_X } from './layout'

type Ctx = CanvasRenderingContext2D
type Node = readonly [number, number]

const STEEL = { body: '#8a92a2', light: '#c8d0dc', dark: '#4a5060' }
const STONE = { body: '#6e6a74', light: '#96929c', dark: '#4a4650' }
const WOOD = { body: '#8a5c38', light: '#b88250' }
const LEAF = { body: '#244a30', light: '#3a6e44' }
const PLINTH = { width: 34, height: 9 }

const TRUNK_NODES: Node[] = [
  [0, 14],
  [0, 30],
  [0, 46],
  [0, 60],
]

const BRANCH_NODES: Node[] = [
  [12, 28],
  [12, 42],
]

const PIPES: (readonly [Node, Node])[] = [
  [
    [0, 8],
    [0, 60],
  ],
  [
    [0, 18],
    [12, 28],
  ],
  [
    [12, 28],
    [12, 42],
  ],
  [
    [12, 42],
    [0, 52],
  ],
]

const BENCHES = [754, 872, 1126, 1270]

const HEDGES = [
  { x: 818, width: 13 },
  { x: 1110, width: 13 },
  { x: 1152, width: 13 },
]

export function drawCourtyard(ctx: Ctx): void {
  drawSculpture(ctx)

  for (const x of BENCHES) {
    drawBench(ctx, x)
  }

  drawLunch(ctx, 1270)

  for (const { x, width } of HEDGES) {
    drawHedge(ctx, x, width)
  }
}

function drawSculpture(ctx: Ctx): void {
  const left = SCULPTURE_X - PLINTH.width / 2

  fillRect(ctx, STONE.dark, left - 2, FLOOR - 2, PLINTH.width + 4, 2)

  layCourses(
    ctx,
    { left, top: FLOOR - PLINTH.height, width: PLINTH.width, height: PLINTH.height - 2 },
    { color: STONE.body, width: 12, height: 4, shift: 6, joint: 0.8 },
  )

  fillRect(ctx, STONE.light, left, FLOOR - PLINTH.height, PLINTH.width, 1)
  fillRect(ctx, '#c8a45a', SCULPTURE_X - 5, FLOOR - 6, 10, 2)

  for (const [from, to] of PIPES) {
    drawPipe(ctx, from, to)
  }

  for (const node of TRUNK_NODES) {
    drawNode(ctx, node, STEEL.body, STEEL.light)
  }

  for (const node of BRANCH_NODES) {
    drawNode(ctx, node, '#1e7a58', '#5ac89a')
  }

  addGlow(ctx, 'rgba(255,210,150,.35)', SCULPTURE_X + 2, FLOOR - PLINTH.height - 4, 22)
}

function drawPipe(ctx: Ctx, [fromX, fromY]: Node, [toX, toY]: Node): void {
  const steps = toY - fromY

  for (let i = 0; i <= steps; i++) {
    const x = SCULPTURE_X + Math.round(fromX + ((toX - fromX) * i) / steps)

    fillRect(ctx, STEEL.dark, x - 1, FLOOR - fromY - i, 3, 1)
    fillRect(ctx, STEEL.light, x - 1, FLOOR - fromY - i, 1, 1)
  }
}

function drawNode(ctx: Ctx, [dx, dy]: Node, body: string, light: string): void {
  fillEllipse(ctx, SCULPTURE_X + dx, FLOOR - dy, 4, 4, STEEL.dark)
  fillEllipse(ctx, SCULPTURE_X + dx, FLOOR - dy, 3, 3, body)
  fillRect(ctx, light, SCULPTURE_X + dx - 2, FLOOR - dy - 2, 2, 1)
}

function drawBench(ctx: Ctx, x: number): void {
  const legOffsets = [2, 19]

  for (const dx of legOffsets) {
    fillRect(ctx, STEEL.dark, x + dx, FLOOR - 13, 2, 13)
  }

  const plankHeights = [13, 10]

  for (const y of plankHeights) {
    fillRect(ctx, WOOD.body, x, FLOOR - y, 23, 2)
  }

  for (const y of plankHeights) {
    fillRect(ctx, '#9c6a42', x, FLOOR - y, 23, 1)
    fillRect(ctx, '#74492c', x + (y % 7) + 4, FLOOR - y + 1, 6, 1)
  }

  fillRect(ctx, WOOD.light, x - 1, FLOOR - 6, 25, 1)
  fillRect(ctx, WOOD.body, x - 1, FLOOR - 5, 25, 1)
}

function drawLunch(ctx: Ctx, x: number): void {
  fillRect(ctx, '#e8ecf0', x + 5, FLOOR - 10, 3, 4)
  fillRect(ctx, '#7a4a30', x + 5, FLOOR - 10, 3, 1)
  fillRect(ctx, '#c8a070', x + 12, FLOOR - 9, 5, 3)
}

function drawHedge(ctx: Ctx, x: number, width: number): void {
  fillRect(ctx, STONE.body, x, FLOOR - 5, width, 5)
  fillRect(ctx, STONE.light, x, FLOOR - 5, width, 1)

  for (let dx = 0; dx < width; dx++) {
    const height = 6 + ((dx * 5) % 3)

    for (let dy = 0; dy < height; dy++) {
      const leafColor = closeTone(LEAF.body, noise(x + dx * 7 + dy * 3))

      fillRect(ctx, leafColor, x + dx, FLOOR - 6 - dy, 1, 1)
    }

    if (dx % 3 === 0) {
      fillRect(ctx, LEAF.light, x + dx, FLOOR - 4 - height, 1, 2)
    }
  }
}
