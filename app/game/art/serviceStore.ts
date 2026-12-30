import { noise } from '#engine/math'
import { fillRect, mixColor } from '#engine/pixel'
import { zoneAt } from '../level'
import { createCanvas } from './backdrop'
import { CAGE } from './serviceLayout'
import { viewport } from '../viewport'

type Ctx = CanvasRenderingContext2D

const MARGIN = 48
const WIDTH = CAGE.right - CAGE.left + MARGIN * 2
const HEIGHT = CAGE.bottom - CAGE.top
const CENTER = WIDTH / 2
const EYE = 26
const FLOOR_DROP = HEIGHT - EYE
const SHELF_RISE = 42
const AISLE_HALF = 21
const LEVELS = [0, 0.27, 0.54, 0.81]
const DISTANCES = [0.26, 0.34, 0.45, 0.6, 0.8, 1]
const TRAVEL = 0.4
const HAZE = '#6a5438'
const SHADE = '#0c0d12'
const CARDBOARD = ['#4a3826', '#584228', '#3c2e22']

export interface StoreRow {
  image: HTMLCanvasElement
  distance: number
}

export function bakeServiceStore(): StoreRow[] {
  const layers = DISTANCES.map((distance, i) => {
    const [image, ctx] = createCanvas(WIDTH, HEIGHT)

    if (i === 0) {
      drawFarEnd(ctx, distance)
    }

    drawShelfRow(ctx, distance, i)

    return { image, distance }
  })

  return layers
}

function drawFarEnd(ctx: Ctx, distance: number): void {
  const ground = EYE + Math.round(FLOOR_DROP * distance)

  fillRect(ctx, '#17161a', 0, 0, WIDTH, HEIGHT)
  fillRect(ctx, HAZE, CENTER - 7, EYE - 11, 14, ground - EYE + 11)
  fillRect(ctx, '#a88450', CENTER - 4, EYE - 9, 8, 9)
  fillRect(ctx, '#ffdc98', CENTER - 1, EYE - 10, 3, 2)

  for (let y = ground; y < HEIGHT; y++) {
    const near = (y - ground) / (HEIGHT - ground)

    fillRect(ctx, mixColor('#5a4832', '#1c1b1f', near), 0, y, WIDTH, 1)
  }
}

function drawShelfRow(ctx: Ctx, distance: number, row: number): void {
  const ground = EYE + Math.round(FLOOR_DROP * distance)
  const rise = Math.round(SHELF_RISE * distance)
  const aisle = Math.round(AISLE_HALF * distance)
  const haze = (1 - distance) * 0.55
  const tone = (color: string) => mixColor(mixColor(color, SHADE, 0.35), HAZE, haze)

  const sides = [-1, 1]

  for (const side of sides) {
    const inner = CENTER + side * aisle
    const from = side < 0 ? 0 : inner

    fillRect(ctx, tone('#16171c'), from, ground - rise, CENTER - aisle, rise)

    LEVELS.forEach((level, shelf) => {
      const bottom = ground - 1 - Math.round(rise * level)

      drawStock(ctx, { inner, side, bottom, distance, seed: row * 40 + shelf * 9 + side * 3 }, tone)
      fillRect(ctx, tone('#4a4e58'), from, bottom, CENTER - aisle, 1)
    })

    const postX = side < 0 ? inner - 1 : inner

    fillRect(ctx, tone('#7a7466'), postX, ground - rise, 1, rise)
  }
}

function drawStock(
  ctx: Ctx,
  spot: { inner: number; side: number; bottom: number; distance: number; seed: number },
  tone: (color: string) => string,
): void {
  const { inner, side, bottom, distance, seed } = spot
  let reach = 2

  for (let i = 0; reach < CENTER; i++) {
    const width = Math.max(2, Math.round((8 + noise(seed + i) * 8) * distance))
    const height = Math.max(1, Math.round((5 + noise(seed + i + 70) * 5) * distance))
    let x: number

    if (side < 0) {
      x = inner - reach - width
    } else {
      x = inner + reach
    }

    if (noise(seed + i + 140) > 0.18) {
      fillRect(
        ctx,
        tone(CARDBOARD[i % CARDBOARD.length] ?? '#4a3826'),
        x,
        bottom - height,
        width,
        height,
      )

      fillRect(ctx, tone('#7a603e'), x, bottom - height, width, 1)
    }

    reach += width + 1
  }
}

export function drawServiceStore(ctx: Ctx, rows: StoreRow[], viewX: number): void {
  if (viewX + viewport.width < CAGE.left || viewX > CAGE.right) {
    return
  }

  const zone = zoneAt((CAGE.left + CAGE.right) / 2)
  const travel = viewX - (zone.left + zone.right - viewport.width) / 2

  ctx.save()
  ctx.beginPath()
  ctx.rect(CAGE.left, CAGE.top, CAGE.right - CAGE.left, HEIGHT)
  ctx.clip()

  for (const { image, distance } of rows) {
    ctx.drawImage(
      image,
      CAGE.left - MARGIN + Math.round(travel * TRAVEL * (1 - distance)),
      CAGE.top,
    )
  }

  ctx.restore()
}
