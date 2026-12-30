import { seededRandom } from '#engine/math'
import { fillRect } from '#engine/pixel'
import { drawParcel } from '../parcels'
import { ROOM } from '../serviceLayout'

const REAR = ROOM.back + 3

const BOXES = [
  { dx: 268, bottom: REAR, width: 19, height: 13 },
  { dx: 289, bottom: REAR, width: 18, height: 13 },
  { dx: 272, bottom: REAR - 13, width: 15, height: 10 },
]

export function drawBoxes(ctx: CanvasRenderingContext2D): void {
  const random = seededRandom(23)

  for (const { dx, bottom, width, height } of BOXES) {
    if (bottom === REAR) {
      fillRect(ctx, 'rgba(0,0,0,.4)', ROOM.left + dx - 1, bottom - 1, width + 5, 1)
    }

    drawParcel(ctx, { x: ROOM.left + dx, bottom, width, height, area: 'service' }, random)
  }
}
