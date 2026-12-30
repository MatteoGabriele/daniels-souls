import { noise } from '#engine/math'
import { addGlow, fillRect } from '#engine/pixel'
import type { Point } from '../level'

type Ctx = CanvasRenderingContext2D

const CORE = '#ffffff'
const EDGE = '#00dc82'
const SEGMENT = 9
const JITTER = 7
const FORK_LENGTH = 16

export function drawBolt(ctx: Ctx, from: Point, to: Point, seed: number, jitter = JITTER): void {
  const points = boltPoints(from, to, seed, jitter)

  for (const [color, width] of [
    [EDGE, 3],
    [CORE, 1],
  ] as const) {
    points.forEach((point, i) => {
      const next = points[i + 1]

      if (next) {
        drawSegment(ctx, point, next, color, width)
      }
    })
  }

  points.forEach((point, i) => {
    if (i === 0 || i === points.length - 1 || noise(seed + i * 5) < 0.7) {
      return
    }

    const angle = Math.atan2(to.y - from.y, to.x - from.x) + (noise(seed + i) - 0.5) * 2

    drawSegment(
      ctx,
      point,
      { x: point.x + Math.cos(angle) * FORK_LENGTH, y: point.y + Math.sin(angle) * FORK_LENGTH },
      EDGE,
      1,
    )
  })

  addGlow(ctx, 'rgba(120,255,200,.6)', to.x, to.y, 18)
}

function boltPoints(from: Point, to: Point, seed: number, jitter: number): Point[] {
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1
  const count = Math.max(2, Math.round(length / SEGMENT))
  const side = { x: -(to.y - from.y) / length, y: (to.x - from.x) / length }

  const points = Array.from({ length: count + 1 }, (_, i) => {
    const t = i / count
    const isEnd = i === 0 || i === count
    const bend = (noise(seed + i * 3) - 0.5) * 2 * jitter
    const offset = isEnd ? 0 : bend

    return {
      x: from.x + (to.x - from.x) * t + side.x * offset,
      y: from.y + (to.y - from.y) * t + side.y * offset,
    }
  })

  return points
}

function drawSegment(ctx: Ctx, from: Point, to: Point, color: string, width: number): void {
  const steps = Math.ceil(Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y), 1))
  const half = (width - 1) / 2

  for (let i = 0; i <= steps; i++) {
    const t = i / steps

    fillRect(
      ctx,
      color,
      from.x + (to.x - from.x) * t - half,
      from.y + (to.y - from.y) * t,
      width,
      1,
    )
  }
}
