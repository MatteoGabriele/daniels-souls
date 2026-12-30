import { seededRandom } from '#engine/math'
import { fillRect } from '#engine/pixel'
import { WORLD_HEIGHT } from '../constants'
import type { Point } from '../level'
import { createCanvas } from './backdrop'
import { DEN, HEAP } from './jamesLayout'
import { lightHeap } from './jamesLight'
import { bakeFloating, type FloatingSprites } from './jamesMagic'
import { JAMES_STRING } from './jamesString'
import { KITCHEN_BULBS } from './giantKitchen/life'
import { drawParcel } from './parcels'
import { drawQuilt } from './quilt'
import { dropBoxes, type Slope } from './boxDrop'

interface Layer {
  base: number
  seed: number
  light: number
  slope: Slope
  hasQuilt?: boolean
}

export interface JamesHeap {
  far: HTMLCanvasElement
  rear: HTMLCanvasElement
  front: HTMLCanvasElement
  floating: FloatingSprites
  isEven: FloatingSprites
}

const { width: WIDTH } = HEAP
const { ceiling: CEILING, floor: FLOOR } = DEN
const LIT_BULBS = [...JAMES_STRING.bulbs, ...KITCHEN_BULBS]
const GAP = '#1c130e'

const FAR: Layer = {
  base: FLOOR - 9,
  seed: 91,
  light: 0.42,
  slope: [
    [20, 14],
    [40, 40],
    [60, 56],
    [74, 62],
    [88, 48],
    [100, 26],
    [110, 8],
  ],
}

const REAR: Layer = {
  base: FLOOR - 5,
  seed: 23,
  light: 0.66,
  slope: [
    [48, 6],
    [66, 22],
    [90, 34],
    [112, 40],
    [140, 36],
    [160, 26],
    [176, 14],
    [186, 6],
  ],
}

const FRONT: Layer = {
  base: FLOOR,
  seed: 57,
  light: 1,
  slope: [
    [50, 8],
    [60, 13],
    [116, 14],
    [124, 25],
    [148, 27],
    [164, 20],
    [178, 13],
    [192, 6],
  ],
  hasQuilt: true,
}

export const bakeJamesHeap = (): JamesHeap => ({
  far: bakeLayer(FAR),
  rear: bakeLayer(REAR, LIT_BULBS),
  front: bakeLayer(FRONT, LIT_BULBS),
  floating: bakeFloating(),
  isEven: bakeFloating('name'),
})

function bakeLayer(
  { base, seed, light, slope, hasQuilt }: Layer,
  bulbs?: Point[],
): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(WIDTH, WORLD_HEIGHT)
  const random = seededRandom(seed)
  const { boxes, surface } = dropBoxes(slope, base - CEILING - 1, random)

  surface.forEach((height, x) =>
    fillRect(ctx, GAP, x, base - Math.max(0, height - 5), 1, Math.max(0, height - 5)),
  )

  for (const { x, rise, width, height, tilt } of boxes) {
    drawParcel(ctx, { x, bottom: base - rise, width, height, tilt, area: 'service' }, random)
  }

  if (hasQuilt) {
    drawQuilt(ctx, DEN.left, surface, base)
  }

  lightHeap(ctx, light, bulbs)
  ctx.clearRect(0, 0, WIDTH, CEILING)

  return canvas
}
