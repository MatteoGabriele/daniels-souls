import { fillRect } from '#engine/pixel'
import { ROWS, TILE } from '../constants'
import { DEPOT } from '../level'
import type { Carton } from './carton/carton'
import { NPM } from './carton/label'
import { drawCarton, renderCarton, shadeCarton, type CartonImage } from './carton/render'
import { boxDepthIn } from './floorView'

type Ctx = CanvasRenderingContext2D
type Size = keyof typeof SIZES
type Box = [size: Size, x: number, rise: number, look: number, tilt?: number]

const SIZES = {
  large: { width: 20, height: 13 },
  medium: { width: 15, height: 10 },
  small: { width: 10, height: 8 },
}

const LOOKS: Pick<Carton, 'seed' | 'wear' | 'label'>[] = [
  { seed: 12, wear: 'clean', label: 'slip' },
  { seed: 12, wear: 'clean', label: NPM },
  { seed: 31, wear: 'battered', label: 'slip' },
  { seed: 7, wear: 'clean', label: 'none' },
  { seed: 7, wear: 'open', label: 'slip' },
]

const FLOOR = (ROWS - 2) * TILE
const LEFT = (DEPOT.left + 1) * TILE
const CATWALK_Y = 5 * TILE

const SHELF_LAYOUTS: Box[][] = [
  [
    ['large', 0, 0, 1],
    ['large', 21, 0, 0],
    ['small', 42, 0, 3],
  ],
  [
    ['medium', 1, 0, 0],
    ['medium', 17, 0, 3],
    ['medium', 33, 0, 0],
    ['medium', 9, 10, 2],
    ['medium', 25, 10, 0],
  ],
  [
    ['large', 0, 0, 2],
    ['small', 24, 0, 0],
    ['small', 35, 0, 3],
    ['small', 29, 8, 0],
  ],
  [
    ['medium', 0, 0, 4],
    ['large', 20, 0, 1],
    ['small', 41, 0, 0],
  ],
  [
    ['small', 0, 0, 0],
    ['small', 11, 0, 3],
    ['small', 5, 8, 0],
    ['large', 30, 0, 0],
  ],
  [
    ['large', 1, 0, 0],
    ['medium', 24, 0, 2],
    ['medium', 25, 10, 0],
  ],
]

const CATWALK_BOXES: Box[] = [
  ['medium', 0, 0, 2],
  ['small', 2, 10, 3],
  ['large', 22, 0, 0],
]

const STACKS: { x: number; boxes: Box[] }[] = [
  {
    x: LEFT + 238,
    boxes: [
      ['large', 0, 0, 1],
      ['large', 21, 0, 2],
      ['small', 43, 0, 4],
      ['large', 1, 13, 0],
      ['medium', 23, 13, 0],
      ['medium', 4, 26, 2, 0.05],
    ],
  },
  {
    x: LEFT + 385,
    boxes: [
      ['medium', 0, 0, 0],
      ['medium', 1, 10, 2],
      ['small', 3, 20, 0],
    ],
  },
  {
    x: LEFT + 428,
    boxes: [
      ['large', 0, 0, 2],
      ['medium', 2, 13, 0],
    ],
  },
]

const BACK = {
  left: LEFT + 84,
  base: FLOOR - 4,
  step: 21,
  shade: 'rgba(20,14,32,.68)',
  counts: [3, 6, 5, 5, 7, 8, 7, 6, 2, 2, 2, 2, 6, 8, 8, 7, 8, 8, 6],
}

const sprites = new Map<string, CartonImage>()

function spriteOf([size, , , look, tilt = 0]: Box, shade = ''): CartonImage {
  const keyParts = [size, look, tilt, shade]
  const key = keyParts.join()
  const known = sprites.get(key)

  if (known) {
    return known
  }

  const carton = { ...SIZES[size], ...(LOOKS[look] ?? { seed: 0 }), depth: boxDepthIn('archive') }

  const isNpmSlip = size === 'small' && carton.label === NPM
  const shownCarton: Carton = isNpmSlip ? { ...carton, label: 'slip' } : carton
  const sprite = renderCarton(shownCarton, -tilt)

  if (shade) {
    shadeCarton(sprite, shade)
  }

  sprites.set(key, sprite)

  return sprite
}

function drawBox(ctx: Ctx, left: number, bottom: number, box: Box, shade?: string): void {
  const [size, x, rise] = box
  const { width, height } = SIZES[size]

  drawCarton(ctx, spriteOf(box, shade), left + x + width / 2, bottom - rise - height / 2)
}

export function drawArchiveBack(ctx: Ctx): void {
  const { left, base, step, shade, counts } = BACK
  const { height } = SIZES.large

  const highestStack = Math.max(...counts)

  for (let row = 0; row < highestStack; row++) {
    counts.forEach((count, column) => {
      if (row >= count) {
        return
      }

      const isTop = row === count - 1
      const hasMediumCarton = isTop && column % 3 === 1
      const size: Size = hasMediumCarton ? 'medium' : 'large'
      const look = (column * 2 + row * 3) % 4

      drawBox(
        ctx,
        left + column * step,
        base,
        [size, (column + row) % 2, row * height, look],
        shade,
      )
    })
  }
}

export function drawArchiveStacks(ctx: Ctx): void {
  for (const { x, boxes } of STACKS) {
    fillRect(ctx, 'rgba(6,4,12,.5)', x - 1, FLOOR - 1, 46, 1)

    for (const box of boxes) {
      drawBox(ctx, x, FLOOR, box)
    }
  }
}

export function drawCatwalkBoxes(ctx: Ctx): void {
  for (const box of CATWALK_BOXES) {
    drawBox(ctx, LEFT + 32, CATWALK_Y, box)
  }
}

export function drawShelfRow(ctx: Ctx, left: number, bottom: number, turn: number): void {
  for (const box of SHELF_LAYOUTS[turn % SHELF_LAYOUTS.length] ?? []) {
    drawBox(ctx, left, bottom, box)
  }
}
