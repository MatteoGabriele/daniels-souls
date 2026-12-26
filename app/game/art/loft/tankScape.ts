import { fillRect, mixColor, noise } from '../../pixel'
import { bakeShape, type Blob, type Shape } from '../shaded'
import { TANK } from './layout'
import { drawLine, fillShape, recede, type Spot } from './perspective'

type Ctx = CanvasRenderingContext2D

const WIDTH = TANK.right - TANK.left
const HEIGHT = TANK.bottom - TANK.top
const SURFACE = TANK.water - TANK.top
const BED = TANK.sand - TANK.top
const INNER_DEPTH = 0.17
const ROCK = ['#0c1c2a', '#1c3444', '#34505e', '#55747c', '#86a29c', '#b8c8b4']
const REDDISH = ['#1c1622', '#3a2834', '#5e4048', '#88645c', '#b08c74', '#d4b494']
const WOOD = ['#1a1014', '#38221e', '#5c3a28', '#80563a', '#a87c54']

interface Rock extends Blob {
  ramp: string[]
}

const ROCKS: Rock[] = [
  { x: 20, y: BED - 8, rx: 21, ry: 14, ramp: ROCK }, { x: 9, y: BED - 22, rx: 12, ry: 13, ramp: REDDISH }, { x: 36, y: BED - 2, rx: 13, ry: 7, ramp: REDDISH },
  { x: 136, y: BED - 9, rx: 20, ry: 15, ramp: REDDISH }, { x: 149, y: BED - 27, rx: 12, ry: 16, ramp: ROCK }, { x: 118, y: BED - 2, rx: 11, ry: 6, ramp: ROCK },
]

let scape: HTMLCanvasElement | undefined

export function drawTankScape(ctx: Ctx): void {
  scape ??= bakeScape()
  ctx.drawImage(scape, TANK.left, TANK.top)
}

function bakeScape(): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  drawDeepWater(ctx)
  drawInnerWalls(ctx)
  drawWood(ctx)
  for (const rock of ROCKS) drawRock(ctx, rock)
  drawBed(ctx)
  return canvas
}

function drawDeepWater(ctx: Ctx): void {
  fillRect(ctx, '#0a1622', 0, 0, WIDTH, SURFACE)
  for (let y = SURFACE; y < HEIGHT; y++) {
    const depth = (y - SURFACE) / (HEIGHT - SURFACE)
    for (let x = 0; x < WIDTH; x += 2) {
      const side = Math.abs(x / WIDTH - 0.5) * 2
      const shade = Math.min(1, depth * 0.75 + side ** 3 * 0.35 + (noise(x * 3 + y * 131) - 0.5) * 0.08)
      fillRect(ctx, mixColor('#3aa2b4', '#0b2c48', Math.round(shade * 12) / 12), x, y, 2, 1)
    }
  }
  for (let x = 0; x < WIDTH; x++) {
    const height = 12 + noise(Math.floor(x / 11)) * 14 + noise(Math.floor(x / 4) + 60) * 5
    fillRect(ctx, 'rgba(12,48,68,.6)', x, BED - height, 1, height)
  }
}

function drawInnerWalls(ctx: Ctx): void {
  const vanish = WIDTH / 2
  const inTank = (x: number, y: number, depth: number): Spot => {
    const spot = recede({ x, y: y + TANK.top }, depth, vanish)
    return { x: spot.x, y: spot.y - TANK.top }
  }
  for (const [x, tone] of [[0, 'rgba(8,36,58,.45)'], [WIDTH, 'rgba(120,220,230,.13)']] as const) {
    fillShape(ctx, [inTank(x, SURFACE, 0), inTank(x, SURFACE, INNER_DEPTH), inTank(x, HEIGHT, INNER_DEPTH), inTank(x, HEIGHT, 0)], tone)
    drawLine(ctx, inTank(x, SURFACE, INNER_DEPTH), inTank(x, BED, INNER_DEPTH), 'rgba(150,230,240,.35)')
  }
  fillShape(ctx, [inTank(0, SURFACE, 0), inTank(0, SURFACE, INNER_DEPTH), inTank(WIDTH, SURFACE, INNER_DEPTH), inTank(WIDTH, SURFACE, 0)], '#8fdfe6', '#4fb4c2')
  fillShape(ctx, [inTank(0, BED, 0), inTank(0, BED, INNER_DEPTH), inTank(WIDTH, BED, INNER_DEPTH), inTank(WIDTH, BED, 0)], '#6d6a58', '#b89a6c')
}

function drawRock(ctx: Ctx, { x, y, rx, ry, ramp }: Rock): void {
  const shape: Shape = {
    solid: [{ x: 0, y: 0, rx, ry }, { x: -rx * 0.35, y: -ry * 0.35, rx: rx * 0.6, ry: ry * 0.8 }, { x: rx * 0.45, y: -ry * 0.1, rx: rx * 0.5, ry: ry * 0.75 }],
    ramp, outline: '#08141e',
  }
  const size = Math.ceil(Math.max(rx, ry)) + 6
  ctx.drawImage(bakeShape(shape, size), Math.round(x - size), Math.round(y - size))
  for (let i = 0; i < 22; i++) {
    const angle = noise(i + x) * Math.PI * 2
    const reach = noise(i + 40 + x) * 0.75
    fillRect(ctx, i % 3 ? 'rgba(6,16,26,.4)' : 'rgba(110,180,120,.5)', x + Math.cos(angle) * rx * reach, y + Math.sin(angle) * ry * reach, 2, 1)
  }
}

function drawWood(ctx: Ctx): void {
  for (const [fromX, fromY, toX, toY, size, bend] of [[44, BED, 8, 28, 5, 9], [26, 45, 40, 24, 3, -4], [112, BED, 146, 36, 5, -8], [130, 47, 118, 28, 2, 3]] as const) {
    for (let i = 0; i <= 60; i++) {
      const share = i / 60
      const x = fromX + (toX - fromX) * share
      const y = fromY + (toY - fromY) * share + Math.sin(share * Math.PI) * bend
      const thick = Math.max(1, size * (1 - share * 0.6))
      for (let row = 0; row < thick + 1; row++) fillRect(ctx, WOOD[Math.max(0, WOOD.length - 1 - Math.round((row / thick) * 4))] ?? '#38221e', x, y + row, 2, 1)
    }
  }
}

function drawBed(ctx: Ctx): void {
  for (let x = 0; x < WIDTH; x++) {
    const top = BED - 2 + Math.round(Math.sin(x * 0.09) * 1.4 + noise(Math.floor(x / 5)) * 1.2)
    for (let y = top; y < HEIGHT; y++) {
      const grain = noise(x * 17 + y * 251)
      fillRect(ctx, y === top ? '#f0dcb0' : grain > 0.8 ? '#e4c890' : grain > 0.4 ? '#c0a070' : '#947a58', x, y, 1, 1)
    }
  }
  for (let i = 0; i < 34; i++) {
    const x = noise(i + 500) * WIDTH
    const size = 1 + Math.floor(noise(i + 9) * 3)
    fillRect(ctx, ['#6a7c88', '#d8d0c4', '#8a5a4a', '#3c5464'][i % 4] ?? '#6a7c88', x, BED - 1 + noise(i) * 4, size + 1, size)
    fillRect(ctx, 'rgba(255,255,255,.35)', x, BED - 1 + noise(i) * 4, size, 1)
  }
}
