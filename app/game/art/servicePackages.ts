import { fillRect, seededRandom } from '../pixel'
import { drawParcel } from './parcels'
import { ROOM } from './serviceLayout'

type Ctx = CanvasRenderingContext2D

type Package = [dx: number, bottom: number, width: number, height: number, tilt: number]

const REAR = ROOM.back + 3
const FRONT = ROOM.floor

const PACKAGES: Package[] = [
  [222, REAR, 19, 13, 0], [224, REAR - 13, 15, 10, 0],
  [270, REAR, 19, 13, 0], [291, REAR, 16, 13, 0], [273, REAR - 13, 16, 11, 0],
]
const OPEN_BOX = { x: ROOM.left + 178, bottom: FRONT, width: 19, height: 10, area: 'service' as const, wear: 'open' as const }

export function drawServicePackages(ctx: Ctx): void {
  const random = seededRandom(17)
  for (const [dx, bottom, width, height, tilt] of PACKAGES) {
    if (bottom >= REAR) fillRect(ctx, 'rgba(0,0,0,.35)', ROOM.left + dx - 1, bottom - 1, width + 4, 1)
    drawParcel(ctx, { x: ROOM.left + dx, bottom, width, height, tilt, area: 'service' }, random)
  }
  drawParcel(ctx, OPEN_BOX, seededRandom(5))
}
