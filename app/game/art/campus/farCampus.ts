import { seededRandom } from '#engine/math'
import { fillRect } from '#engine/pixel'
import { YARD_LEFT } from '../../level'
import { createCanvas } from '../backdrop'
import { FLOOR } from './layout'
import { drawScooterRider } from './scooter'

type Ctx = CanvasRenderingContext2D

const WIDTH = 960
const FACTOR = 0.6
const RING = { left: 238, right: 368, top: 118, floor: 145 }
const ROAD_Y = 153

const REDWOODS = [
  [232, 40],
  [243, 30],
  [364, 38],
  [376, 46],
  [388, 34],
  [402, 42],
  [214, 26],
  [196, 20],
  [60, 26],
  [112, 22],
  [128, 18],
  [462, 28],
  [474, 38],
  [486, 24],
  [590, 34],
  [602, 44],
  [616, 30],
  [690, 22],
  [760, 36],
  [772, 28],
  [850, 42],
  [862, 32],
  [920, 24],
] as const

const RIDE = { from: -20, to: 980 }

const RIDERS = [
  { speed: 21, period: 53, delay: 17, coat: '#6aa0c8', facing: -1, floor: ROAD_Y + 2 },
  { speed: 26, period: 45, delay: 0, coat: '#c8687e', facing: 1, floor: ROAD_Y + 4 },
]

export const farShift = (viewX: number) =>
  Math.round(YARD_LEFT + (viewX - YARD_LEFT) * (1 - FACTOR))

export function bakeFarCampus(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(WIDTH, FLOOR)

  for (const [x, height] of REDWOODS) {
    drawRedwood(ctx, x, height)
  }

  drawRing(ctx)
  drawLand(ctx)

  return canvas
}

function drawRedwood(ctx: Ctx, x: number, height: number): void {
  const base = RING.floor + 2

  for (let i = 0; i < height; i++) {
    const half = Math.round((i / height) * 5 + (i % 4) * 0.6)

    const treeColor = i % 4 ? '#0c0c16' : '#141322'

    fillRect(ctx, treeColor, x - half, base - height + i, half * 2 + 1, 1)
  }
}

function drawRing(ctx: Ctx): void {
  const { left, right, top, floor } = RING
  const random = seededRandom(19)
  const middle = (left + right) / 2

  for (let x = left; x < right; x++) {
    const bend = Math.round(((x - middle) / (right - middle)) ** 2 * 5)
    const roof = top + bend

    fillRect(ctx, '#17141f', x, roof, 1, floor - roof)
    fillRect(ctx, '#4a4254', x, roof, 1, 1)
    fillRect(ctx, '#2e2838', x, roof + 11 - Math.round(bend / 2), 1, 2)

    const windowBands = [roof + 4, roof + 16 - bend]

    for (const band of windowBands) {
      const lit = Math.floor(x / 5) % 3 !== 0 && random() > 0.12

      const windowColor = lit ? '#7a5a34' : '#1e2030'

      fillRect(ctx, windowColor, x, band, 1, 5)
    }

    if (x % 5 === 0) {
      fillRect(ctx, '#17141f', x, roof + 2, 1, floor - roof - 2)
    }
  }
}

function drawLand(ctx: Ctx): void {
  const random = seededRandom(8)

  for (let x = 0; x < WIDTH; x++) {
    const slope = Math.sin(x * 0.035) * 1.6
    const bumps = Math.sin(x * 0.4) * 0.6
    const hill = RING.floor - 1 - Math.round(slope + bumps)

    fillRect(ctx, '#0b0b13', x, hill, 1, FLOOR - hill)

    if (random() > 0.6) {
      fillRect(ctx, '#151624', x, hill, 1, 2)
    }
  }

  fillRect(ctx, '#14131c', 0, ROAD_Y, WIDTH, 4)

  for (let x = 0; x < WIDTH; x += 14) {
    fillRect(ctx, '#2e2a36', x, ROAD_Y + 2, 6, 1)
  }
}

export function drawFarCampus(
  ctx: Ctx,
  image: HTMLCanvasElement,
  viewX: number,
  clock: number,
): void {
  const shift = farShift(viewX)

  ctx.drawImage(image, shift, 0)

  for (const { speed, period, delay, coat, facing, floor } of RIDERS) {
    const travelled = ((clock + delay) % period) * speed
    let x: number

    if (facing > 0) {
      x = RIDE.from + travelled
    } else {
      x = RIDE.to - travelled
    }

    if (x > RIDE.from && x < RIDE.to) {
      drawScooterRider(ctx, Math.round(x + shift), floor, coat, facing)
    }
  }
}
