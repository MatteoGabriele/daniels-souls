import { drawSprite, fillRect, type Palette, type SpriteRows } from '#engine/pixel'
import { tippedCan } from '../../level'
import { cylinderTone, tin } from './tin'

type Ctx = CanvasRenderingContext2D

const FOOD: Palette = {
  e: '#0c0a10',
  c: '#94602c',
  y: '#d8a844',
  r: '#a83428',
  k: '#6e583c',
  K: '#46382a',
  t: '#7a2028',
}

const PIZZA_BOX: SpriteRows = [
  '.eeeeeeeeeee.',
  '.ekkkkkkkkke.',
  '.eKKtttttKKe.',
  '.eKKKKKKKKKe.',
  'eccyyryyyrcce',
  'ekkkkkkkkkkke',
]

const SLICE: SpriteRows = ['cccccc', 'yyryy.', '.yyr..']
const BOX_LEFT = -38
const SLICE_LEFT = -18
const RADIUS = 5
const MOUTH = 3
const LENGTH = 13
const HOOPS = [4, 9]
const EYES = { every: 3.4, shut: 0.2 }

export function drawSpill(ctx: Ctx): void {
  const { x, y } = tippedCan

  drawMouth(ctx)
  drawSprite(ctx, PIZZA_BOX, FOOD, x + BOX_LEFT, y - PIZZA_BOX.length)
  drawSprite(ctx, SLICE, FOOD, x + SLICE_LEFT, y - SLICE.length)
}

const curveAt = (row: number) => Math.sqrt(1 - (row / (RADIUS + 0.5)) ** 2)

function drawMouth(ctx: Ctx): void {
  const { x, y } = tippedCan

  for (let row = -RADIUS; row <= RADIUS; row++) {
    const half = Math.round(MOUTH * curveAt(row))
    const top = y - RADIUS - 1 + row

    const rimTone = row < 0 ? 6 : 4

    fillRect(ctx, tin(rimTone), x - half, top, half * 2 + 1, 1)

    if (Math.abs(row) < RADIUS) {
      const holeColor = row > 2 ? tin(1) : '#07090d'

      fillRect(ctx, holeColor, x - half + 1, top, half * 2 - 1, 1)
    }
  }
}

export function drawTippedCan(ctx: Ctx): void {
  const { x, y } = tippedCan

  for (let row = -RADIUS; row <= RADIUS; row++) {
    const bend = Math.round(MOUTH * curveAt(row))

    for (let along = 0; along < LENGTH; along++) {
      if (row < -RADIUS + Math.floor(along / 7)) {
        continue
      }

      fillRect(
        ctx,
        tin(cylinderTone(row / RADIUS) + reliefAt(along, row)),
        x + bend + along,
        y - RADIUS - 1 + row,
        1,
        1,
      )
    }
  }
}

function reliefAt(along: number, row: number): number {
  if (along === 0) {
    return 2
  }

  if (along === 1 || along === LENGTH - 1) {
    return -2
  }

  if (HOOPS.includes(along)) {
    return 1
  }

  if (HOOPS.includes(along - 1)) {
    return -1
  }

  return row % 2 === 0 ? 0 : -1
}

export function drawRatEyes(ctx: Ctx, clock: number): void {
  if (clock % EYES.every < EYES.shut) {
    return
  }

  const eyeOffsets = [-1, 1]

  for (const dx of eyeOffsets) {
    fillRect(ctx, '#ffb060', tippedCan.x + dx, tippedCan.y - 4, 1, 1)
  }
}
