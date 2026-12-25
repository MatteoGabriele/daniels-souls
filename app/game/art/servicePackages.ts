import { fillRect, seededRandom } from '../pixel'
import { drawParcel } from './parcels'
import { ROOM } from './serviceLayout'
import { drawWeb } from './webs'

type Ctx = CanvasRenderingContext2D

type Package = [dx: number, bottom: number, width: number, height: number]

const REAR = ROOM.back + 3
const FRONT = ROOM.floor
const LID = 3

const PACKAGES: Package[] = [
  [221, REAR, 20, 13], [242, REAR, 14, 12], [225, REAR - 13, 18, 11],
  [304, REAR, 20, 13], [325, REAR, 19, 12], [305, REAR - 13, 18, 12], [324, REAR - 12, 20, 11], [309, REAR - 25, 17, 10], [328, REAR - 23, 13, 8],
  [212, FRONT, 12, 8], [225, FRONT, 19, 11], [245, FRONT, 17, 12], [247, FRONT - 12, 12, 7],
  [299, FRONT, 18, 11], [318, FRONT, 21, 14], [340, FRONT, 11, 9], [301, FRONT - 11, 11, 7], [320, FRONT - 14, 17, 10],
]
const PAPERS = [[110, 157], [152, 154], [196, 158], [206, 156], [263, 158], [294, 157]] as const
const OPEN_BOX = { x: ROOM.left + 178, bottom: FRONT, width: 19, height: 9 }

export function drawServicePackages(ctx: Ctx): void {
  const random = seededRandom(17)
  for (const [dx, y] of PAPERS) fillRect(ctx, '#b0aa98', ROOM.left + dx, y, 4 + (dx % 3), 1)
  for (const [dx, bottom, width, height] of PACKAGES) drawDeepParcel(ctx, { x: ROOM.left + dx, bottom, width, height }, random)
  drawOpenBox(ctx)
  drawWeb(ctx, { x: ROOM.right - 1, y: REAR - 34, side: -1, down: 1, size: 18 })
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
