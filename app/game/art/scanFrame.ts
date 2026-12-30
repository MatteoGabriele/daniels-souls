import { fillRect } from '#engine/pixel'
import type { Point } from './agent'
import { STUDENT_HEIGHT } from './xray'

type Ctx = CanvasRenderingContext2D

const FRAME = { half: 10, above: 3, arm: 4, wide: 14, snap: 2 }
const RINGS = { count: 2, gap: 0.16, time: 0.45, reach: 26, dots: 28 }
const STREAM = { rows: 6, gap: 3, every: 0.18, widths: [7, 4, 9, 5, 8, 3, 6] }

export function drawBrackets(
  ctx: Ctx,
  { x, y }: Point,
  lock: number,
  alarmTime: number | null,
  color: string,
): void {
  if (alarmTime !== null && alarmTime < 0.3 && Math.floor(alarmTime * 20) % 2) {
    return
  }

  const snap = alarmTime === null ? 0 : FRAME.snap
  const far = Math.round((1 - lock) ** 2 * FRAME.wide) - snap
  const left = x - FRAME.half - far
  const right = x + FRAME.half + far
  const top = y - STUDENT_HEIGHT - FRAME.above - far
  const bottom = y + 1 + Math.max(0, far)

  ctx.globalAlpha = 0.3 + lock * 0.7

  for (const [cornerX, sideX] of [
    [left, 1],
    [right, -1],
  ] as const) {
    for (const [cornerY, sideY] of [
      [top, 1],
      [bottom, -1],
    ] as const) {
      let armX: number

      if (sideX > 0) {
        armX = cornerX
      } else {
        armX = cornerX - FRAME.arm + 1
      }

      fillRect(ctx, color, armX, cornerY, FRAME.arm, 1)

      let armY: number

      if (sideY > 0) {
        armY = cornerY
      } else {
        armY = cornerY - FRAME.arm + 1
      }

      fillRect(ctx, color, cornerX, armY, 1, FRAME.arm)
    }
  }

  ctx.globalAlpha = 1
}

export function drawRings(ctx: Ctx, center: Point, time: number, color: string): void {
  for (let ring = 0; ring < RINGS.count; ring++) {
    const age = (time - ring * RINGS.gap) / RINGS.time

    if (age <= 0 || age >= 1) {
      continue
    }

    ctx.globalAlpha = 1 - age

    for (let i = 0; i < RINGS.dots; i++) {
      const angle = (i / RINGS.dots) * Math.PI * 2

      fillRect(
        ctx,
        color,
        Math.round(center.x + Math.cos(angle) * age * RINGS.reach),
        Math.round(center.y + Math.sin(angle) * age * RINGS.reach),
        1,
        1,
      )
    }
  }

  ctx.globalAlpha = 1
}

export function drawDataStream(ctx: Ctx, { x, y }: Point, time: number, color: string): void {
  if (time <= 0) {
    return
  }

  const typed = time / STREAM.every
  const newest = Math.floor(typed)
  const first = Math.max(0, newest - STREAM.rows + 1)

  for (let row = first; row <= newest; row++) {
    const full = STREAM.widths[row % STREAM.widths.length] ?? 0
    let width: number

    if (row === newest) {
      width = Math.ceil(full * (typed - newest))
    } else {
      width = full
    }

    const top = y + (row - first) * STREAM.gap

    ctx.globalAlpha = row === newest ? 1 : 0.55
    fillRect(ctx, color, x, top, 1, 1)
    fillRect(ctx, color, x + 2, top, width, 1)
  }

  ctx.globalAlpha = 1
}
