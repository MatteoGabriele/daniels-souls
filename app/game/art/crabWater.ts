import { noise } from '#engine/math'
import { context2d, fillRect } from '#engine/pixel'
import { COLLAPSE_AT, SHELL_AT, type CrabEnd } from '../crabEnd'
import type { Point } from '../level'
import { createCanvas } from './backdrop'
import { crabFrame, CRAB_FOOT } from './crab'

type Ctx = CanvasRenderingContext2D
type Rgb = readonly [number, number, number]

interface Piece extends Point {
  vx: number
  vy: number
  gravity: number
  color: string
  life: number
}

const SHADES: [number, Rgb][] = [
  [0.62, [190, 244, 248]],
  [0.42, [104, 204, 220]],
  [0.22, [62, 160, 184]],
  [0, [36, 112, 140]],
]

const EDGE: Rgb = [226, 255, 255]
const OPACITY = 235
const PIECE = 2
const LIE_TIME = 0.4
const SAG_AT = 1.5

let art: { statue: HTMLCanvasElement; shell: Piece[]; drops: Piece[] } | null = null

function bake(): typeof art {
  const source = crabFrame({ clip: 'fightThreat', frame: 0 })

  if (!source) {
    return null
  }

  const statue = turnToWater(source)

  return { statue, shell: cutPieces(source, burstPiece), drops: cutPieces(statue, collapsePiece) }
}

function turnToWater(source: HTMLCanvasElement): HTMLCanvasElement {
  const { width, height } = source
  const [canvas, ctx] = createCanvas(width, height)
  const from = context2d(source).getImageData(0, 0, width, height).data
  const image = ctx.createImageData(width, height)

  const isSolid = (x: number, y: number) => {
    const isInside = x >= 0 && x < width && y >= 0 && y < height
    const alpha = from[(y * width + x) * 4 + 3] ?? 0

    return isInside && alpha > 0
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!isSolid(x, y)) {
        continue
      }

      const i = (y * width + x) * 4
      const red = from[i] ?? 0
      const green = from[i + 1] ?? 0
      const blue = from[i + 2] ?? 0
      const light = (red * 0.5 + green * 0.35 + blue * 0.15) / 255

      const isSideEdge = !isSolid(x - 1, y) || !isSolid(x + 1, y)
      const isFlatEdge = !isSolid(x, y - 1) || !isSolid(x, y + 1)
      const isEdge = isSideEdge || isFlatEdge

      const shade = isEdge ? EDGE : (SHADES.find(([least]) => light >= least)?.[1] ?? EDGE)

      image.data.set([...shade, OPACITY], i)
    }
  }

  ctx.putImageData(image, 0, 0)

  return canvas
}

function cutPieces(
  source: HTMLCanvasElement,
  launch: (x: number, y: number, seed: number) => Omit<Piece, 'x' | 'y' | 'color'>,
): Piece[] {
  const { width, height } = source
  const pixels = context2d(source).getImageData(0, 0, width, height).data
  const pieces: Piece[] = []

  for (let row = 0; row < height; row += PIECE) {
    for (let col = 0; col < width; col += PIECE) {
      const i = (row * width + col) * 4

      if (!pixels[i + 3]) {
        continue
      }

      const x = col - CRAB_FOOT.x
      const y = Math.min(0, row - CRAB_FOOT.y)

      pieces.push({
        x,
        y,
        color: `rgb(${pixels[i]},${pixels[i + 1]},${pixels[i + 2]})`,
        ...launch(x, y, i),
      })
    }
  }

  return pieces
}

function burstPiece(x: number, y: number, seed: number): Omit<Piece, 'x' | 'y' | 'color'> {
  const angle = Math.atan2(y + 26, x)
  const speed = 120 * (0.4 + noise(seed) * 0.9)
  const vy = Math.sin(angle) * speed - 120 * noise(seed + 1)

  return {
    vx: Math.cos(angle) * speed,
    vy,
    gravity: 480,
    life: fallTime(y, vy, 480) + LIE_TIME * noise(seed + 2),
  }
}

function collapsePiece(x: number, y: number, seed: number): Omit<Piece, 'x' | 'y' | 'color'> {
  const vy = -20 - noise(seed) * 60 + y * 0.2

  return { vx: x * (1 + noise(seed + 1) * 1.6), vy, gravity: 620, life: fallTime(y, vy, 620) }
}

const fallTime = (y: number, vy: number, gravity: number) =>
  (-vy + Math.sqrt(vy ** 2 - 2 * gravity * y)) / gravity

export function drawWaterCrab(ctx: Ctx, x: number, floor: number, time: number): void {
  art ??= bake()

  if (!art) {
    return
  }

  const { statue } = art
  const wobble = 0.7 + Math.exp((SHELL_AT - time) * 5) * 3
  const sag = Math.max(0, time - SAG_AT) * 14

  for (let row = 0; row < statue.height; row++) {
    const sway = Math.sin(row * 0.32 + time * 13) * wobble
    const drop = sag * Math.max(0, 1 - row / CRAB_FOOT.y)

    ctx.drawImage(
      statue,
      0,
      row,
      statue.width,
      1,
      Math.round(x - CRAB_FOOT.x + sway),
      Math.round(floor - CRAB_FOOT.y + row + drop),
      statue.width,
      1,
    )
  }
}

export function drawCrabPieces(ctx: Ctx, { body, time }: CrabEnd): void {
  if (time < SHELL_AT) {
    return
  }

  art ??= bake()

  if (!art) {
    return
  }

  drawPieces(ctx, art.shell, body, time - SHELL_AT)
  drawPieces(ctx, art.drops, body, time - COLLAPSE_AT)
}

function drawPieces(ctx: Ctx, pieces: Piece[], { x, y }: Point, time: number): void {
  if (time < 0) {
    return
  }

  for (const piece of pieces) {
    if (time > piece.life) {
      continue
    }

    const fall = piece.y + piece.vy * time + (piece.gravity * time ** 2) / 2

    fillRect(
      ctx,
      piece.color,
      x + piece.x + piece.vx * time,
      y + Math.min(0, fall) - 1,
      PIECE,
      PIECE,
    )
  }
}
