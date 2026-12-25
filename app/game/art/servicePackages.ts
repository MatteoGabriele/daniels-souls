import { fillRect, seededRandom } from '../pixel'
import { drawParcel } from './parcels'
import { ROOM } from './serviceLayout'

type Ctx = CanvasRenderingContext2D

type Package = [dx: number, bottom: number, width: number, height: number]

const REAR = ROOM.back + 3
const FRONT = ROOM.floor
const LID = 3

const PACKAGES: Package[] = [
  [219, REAR, 18, 12], [238, REAR, 18, 12], [228, REAR - 12, 18, 11],
  [298, REAR, 18, 12], [317, REAR, 18, 12], [336, REAR, 12, 12],
  [303, REAR - 12, 18, 11], [322, REAR - 12, 18, 11], [312, REAR - 23, 18, 11],
  [329, FRONT, 18, 11],
]
const OPEN_BOX = { x: ROOM.left + 178, bottom: FRONT, width: 19, height: 9 }

export function drawServicePackages(ctx: Ctx): void {
  const random = seededRandom(17)
  for (const [dx, bottom, width, height] of PACKAGES) drawDeepParcel(ctx, { x: ROOM.left + dx, bottom, width, height }, random)
  drawOpenBox(ctx)
}

function drawDeepParcel(ctx: Ctx, box: { x: number; bottom: number; width: number; height: number }, random: () => number): void {
  const top = box.bottom - box.height
  fillRect(ctx, 'rgba(0,0,0,.35)', box.x - 1, box.bottom - 1, box.width + LID, 1)
  for (let i = 1; i <= LID; i++) {
    fillRect(ctx, '#b8966a', box.x + i, top - i, box.width - 1, 1)
    fillRect(ctx, '#46341f', box.x + box.width - 1 + i, top - i + 1, 1, box.height - 1)
  }
  drawParcel(ctx, box, random)
}

function drawOpenBox(ctx: Ctx): void {
  const { x, bottom, width, height } = OPEN_BOX
  const top = bottom - height
  fillRect(ctx, '#2a1e14', x + 1, top - 3, width - 2, 3)
  for (const [dx, rise] of [[3, 2], [7, 4], [11, 3], [14, 1]] as const) fillRect(ctx, '#d8d2c0', x + dx, top - rise, 3, rise)
  drawParcel(ctx, OPEN_BOX, seededRandom(5))
  for (let i = 0; i < 5; i++) {
    fillRect(ctx, '#a8845a', x - 1 - i, top + Math.floor(i / 2), 1, 2)
    fillRect(ctx, '#8a6a44', x + width + i, top + Math.floor(i / 2), 1, 2)
  }
}
