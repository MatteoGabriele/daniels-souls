import { fillRect, noise } from '../../pixel'
import { createCanvas } from '../backdrop'

type Ctx = CanvasRenderingContext2D
type Shape = 'fist' | 'thumb' | 'cuff' | 'trim'

interface Hit {
  shape: Shape
  normal: [x: number, y: number]
}

const SIZE = 22
const TURNS = 24
const REDS = ['#4a0a16', '#7a1420', '#a81e28', '#d43432', '#f05a48', '#ff9a80']
const WHITES = ['#7a6a70', '#a89c9a', '#d0c6b8', '#f0e8d8', '#fffaf0']
const GOLDS = ['#6a3a18', '#a8702a', '#d8a040', '#ffd070']
const RAMPS: Record<Shape, string[]> = { fist: REDS, thumb: REDS, cuff: WHITES, trim: GOLDS }
const OUTLINE = '#22060e'
const LIGHT = [-0.5, -0.66, 0.56] as const

const frames = new Map<string, HTMLCanvasElement>()

function ball(x: number, y: number, centerX: number, centerY: number, wide: number, high: number): [number, number] | null {
  const [dx, dy] = [(x - centerX) / wide, (y - centerY) / high]
  return dx * dx + dy * dy <= 1 ? [dx, dy] : null
}

function hitAt(x: number, y: number): Hit | null {
  const thumb = ball(x, y, -4.4, 0.6, 2.5, 3.9)
  if (thumb) return { shape: 'thumb', normal: thumb }
  const knuckles = ball(x, y, 0.6, -2.4, 5.8, 5)
  if (knuckles) return { shape: 'fist', normal: knuckles }
  const palm = ball(x, y, 0.4, 0.8, 5, 4.6)
  if (palm) return { shape: 'fist', normal: [palm[0], palm[1] * 0.6] }
  if (y < 4 || y > 8.4 || Math.abs(x - 0.3) > 3.9 + (y - 4) * 0.14) return null
  return { shape: y < 5 ? 'trim' : 'cuff', normal: [(x - 0.3) / 4.4, 0] }
}

function colorOf({ shape, normal: [nx, ny] }: Hit, x: number, y: number, angle: number): string {
  const ramp = RAMPS[shape]
  const isSeam = shape === 'fist' && Math.abs(y + 0.4 - Math.abs(x - 0.6) * 0.16) < 0.5 && x > -2.4 && x < 4.4
  const isLace = shape === 'cuff' && Math.abs(x - 0.3) < 1.6 && Math.floor(y * 2) % 3 === 0
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
  const depth = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))
  const light = (nx * cos - ny * sin) * LIGHT[0] + (nx * sin + ny * cos) * LIGHT[1] + depth * LIGHT[2]
  const tone = 0.32 + light * 0.66 - (isSeam ? 0.3 : 0) - (isLace ? 0.45 : 0) - (shape === 'thumb' && nx > 0.55 ? 0.3 : 0)
  return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(tone * ramp.length)))] ?? OUTLINE
}

function bakeGlove(angle: number, scale: number): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(SIZE, SIZE)
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
  const spotAt = (column: number, row: number): [number, number] => {
    const [x, y] = [(column + 0.5 - SIZE / 2) / scale, (row + 0.5 - SIZE / 2) / scale]
    return [x * cos + y * sin, -x * sin + y * cos]
  }
  for (let row = 0; row < SIZE; row++) {
    for (let column = 0; column < SIZE; column++) {
      const spot = spotAt(column, row)
      const hit = hitAt(...spot)
      const isEdge = !hit && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx = 0, dy = 0]) => hitAt(...spotAt(column + dx, row + dy)))
      if (hit) fillRect(ctx, colorOf(hit, ...spot, angle), column, row, 1, 1)
      else if (isEdge) fillRect(ctx, OUTLINE, column, row, 1, 1)
    }
  }
  return canvas
}

export function drawGlove(ctx: Ctx, x: number, y: number, angle: number, scale: number, alpha = 1): void {
  const turn = ((Math.round((angle / (Math.PI * 2)) * TURNS) % TURNS) + TURNS) % TURNS
  const key = `${turn}|${scale}`
  const image = frames.get(key) ?? bakeGlove((turn / TURNS) * Math.PI * 2, scale)
  frames.set(key, image)
  ctx.globalAlpha = alpha
  ctx.drawImage(image, Math.round(x) - SIZE / 2, Math.round(y) - SIZE / 2)
  ctx.globalAlpha = 1
}

export function drawSparkle(ctx: Ctx, x: number, y: number, seed: number, fade: number): void {
  if (noise(seed) > fade) return
  fillRect(ctx, seed % 3 ? '#ffb060' : '#fff0c8', x + (noise(seed + 3) - 0.5) * 9, y + (noise(seed + 7) - 0.5) * 9, 1, 1)
}
