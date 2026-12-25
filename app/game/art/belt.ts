import { BELT_SPEED, beltPath, FALL_GRAVITY, PARCEL, type Belt } from '../belts'
import { fillRect } from '../pixel'

type Ctx = CanvasRenderingContext2D

const HATCH = { width: 12, rise: 14, drop: 5 }
const COLORS = ['#7a5e3e', '#8a6e48', '#6a5034']
const HANGER_GAP = 64
const DOT_GAP = 6

export function drawBelt(ctx: Ctx, { left, right, y }: Belt, ceiling: number): void {
  for (let x = left + 20; x < right - 8; x += HANGER_GAP) fillRect(ctx, '#3a3e48', x, ceiling, 1, y - ceiling)
  fillRect(ctx, '#23262e', left, y, right - left, 4)
  fillRect(ctx, '#6a7080', left, y, right - left, 1)
}

export function drawHatch(ctx: Ctx, x: number, y: number): void {
  fillRect(ctx, '#5a606c', x, y - HATCH.rise, HATCH.width, HATCH.rise + HATCH.drop)
  fillRect(ctx, '#8a909c', x, y - HATCH.rise, HATCH.width, 1)
  fillRect(ctx, '#2a2e38', x + 2, y - HATCH.rise + 3, HATCH.width - 4, 2)
  fillRect(ctx, '#c89a3a', x + 2, y - 5, HATCH.width - 4, 1)
}

export function drawBeltLife(ctx: Ctx, belt: Belt, clock: number): void {
  const { left, right, y, direction, drop } = belt
  const { length, fallTime, path, count } = beltPath(belt)
  const start = direction > 0 ? left - PARCEL.width : right
  ctx.save()
  ctx.beginPath()
  ctx.rect(left - (drop > 0 ? PARCEL.width : 0), y - 20, right - left + (drop > 0 ? PARCEL.width : 0), drop + 24)
  ctx.clip()
  for (let i = 0; i < count; i++) {
    const travelled = clock * BELT_SPEED + (i * path) / count
    const along = travelled % path
    const falling = Math.max(0, along - length) / BELT_SPEED
    const scale = fallTime > 0 ? 1 - (falling / fallTime) ** 4 * 0.6 : 1
    drawMovingParcel(ctx, start + along * direction, y + (FALL_GRAVITY * falling ** 2) / 2, scale, COLORS[i % COLORS.length] ?? '#7a5e3e')
  }
  const shift = direction > 0 ? (clock * BELT_SPEED) % DOT_GAP : DOT_GAP - ((clock * BELT_SPEED) % DOT_GAP)
  for (let x = left + shift; x < right - 2; x += DOT_GAP) fillRect(ctx, '#4a505c', x, y + 2, 2, 1)
  ctx.restore()
}

function drawMovingParcel(ctx: Ctx, x: number, bottom: number, scale: number, color: string): void {
  const width = Math.round(PARCEL.width * scale)
  const height = Math.round(PARCEL.height * scale)
  const left = x + (PARCEL.width - width) / 2
  fillRect(ctx, color, left, bottom - height, width, height)
  fillRect(ctx, '#a08a64', left, bottom - height, width, 1)
  if (scale > 0.8) fillRect(ctx, '#8a2430', left + 3, bottom - 5, 4, 3)
}
