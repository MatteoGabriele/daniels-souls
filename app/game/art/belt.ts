import { fillRect } from '#engine/pixel'
import { BELT_SPEED, beltPath, FALL_GRAVITY, PARCEL, type Belt } from '../belts'
import { drawCarton, renderCarton, shadeCarton, type CartonImage } from './carton/render'
import { drawFixedPackage, FIXED, glowFixed } from './fixedPackage'

type Ctx = CanvasRenderingContext2D

const HATCH = { width: 12, rise: 14, drop: 5 }
const SEEDS = [2, 3, 1]
const SHADE = 'rgba(20,11,32,.5)'
const HANGER_GAP = 64
const DOT_GAP = 6

let sprites: CartonImage[] | undefined

export function drawBelt(ctx: Ctx, { left, right, y }: Belt, ceiling: number): void {
  for (let x = left + 20; x < right - 8; x += HANGER_GAP) {
    fillRect(ctx, '#3a3e48', x, ceiling, 1, y - ceiling)
  }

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
  const { left, right, y, direction, drop, isFixed } = belt
  const { length, path, count } = beltPath(belt)
  const start = direction > 0 ? left - PARCEL.width : right

  ctx.save()
  ctx.beginPath()

  const dropMargin = drop > 0 ? PARCEL.width : 0
  const fixedMargin = isFixed ? PARCEL.width : 0

  ctx.rect(left - dropMargin, y - 20, right - left + dropMargin + fixedMargin, drop + 24)

  ctx.clip()

  for (let i = 0; i < count; i++) {
    const travelled = clock * BELT_SPEED + (i * path) / count
    const along = travelled % path
    const falling = Math.max(0, along - length) / BELT_SPEED

    const content = isFixed ? 'fixed' : i

    drawMovingParcel(ctx, start + along * direction, y + (FALL_GRAVITY * falling ** 2) / 2, content)
  }

  const travel = (clock * BELT_SPEED) % DOT_GAP
  const shift = direction > 0 ? travel : DOT_GAP - travel

  for (let x = left + shift; x < right - 2; x += DOT_GAP) {
    fillRect(ctx, '#4a505c', x, y + 2, 2, 1)
  }

  ctx.restore()
}

function drawMovingParcel(ctx: Ctx, x: number, bottom: number, kind: number | 'fixed'): void {
  if (kind === 'fixed') {
    glowFixed(ctx, x + PARCEL.width / 2, bottom - FIXED.height / 2)
    drawFixedPackage(ctx, x + PARCEL.width / 2, bottom - FIXED.height / 2)

    return
  }

  sprites ??= SEEDS.map((seed) =>
    shadeCarton(renderCarton({ ...PARCEL, depth: 0, seed, wear: 'clean', label: 'slip' }), SHADE),
  )

  const sprite = sprites[kind % sprites.length]

  if (sprite) {
    drawCarton(ctx, sprite, x + PARCEL.width / 2, bottom - PARCEL.height / 2)
  }
}
