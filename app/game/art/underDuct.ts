import type { Point } from '../level'
import { bakeDeadVents, WALL } from './deadVents'
import { bakeLamp, createLitLayer, lightLayer, type Rgb } from './spaceLight'

const GRATE_LIGHT = { x: 88, y: -4, radius: 120, power: 0.72 }
const TINT: Rgb = [1, 0.74, 0.58]
const DUCT_DARK: Rgb = [2, 3, 6]

let wall: HTMLCanvasElement | undefined

export function drawUnderDuct(ctx: CanvasRenderingContext2D, spot: Point): void {
  wall ??= bakeLitWall()
  ctx.drawImage(wall, spot.x, spot.y)
}

function bakeLitWall(): HTMLCanvasElement {
  const layer = createLitLayer(WALL)

  layer.ctx.drawImage(bakeDeadVents(), 0, 0)

  lightLayer(
    layer,
    [
      {
        map: bakeLamp(WALL, GRATE_LIGHT, GRATE_LIGHT.radius),
        power: GRATE_LIGHT.power,
        tint: TINT,
      },
    ],
    DUCT_DARK,
  )

  return layer.canvas
}
