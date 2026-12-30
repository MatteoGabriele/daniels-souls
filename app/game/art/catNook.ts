import { fillRect } from '#engine/pixel'
import { TUBE_CYCLE } from '../ductLife'
import type { Point } from '../level'
import { bakeCatVent, VENT } from './catVent'
import { bakeLamp, createLitLayer, lightLayer, type LitLayer, type Rgb } from './spaceLight'

type Ctx = CanvasRenderingContext2D

interface Stage {
  vent: HTMLCanvasElement
  map: Float32Array
  layer: LitLayer
}

const TUBE = { x: 74, y: 9, width: 6, radius: 74 }
const TINT: Rgb = [0.84, 0.7, 1]
const DEAD_AT = 4.2
const SHAPE = '#241c24'

let stage: Stage | undefined

export function drawCatNook(ctx: Ctx, spot: Point, isFound: boolean, time: number): void {
  const power = tubePower(time % TUBE_CYCLE)

  if (power <= 0) {
    return
  }

  stage ??= createStage()

  const { vent, map, layer } = stage

  layer.ctx.drawImage(vent, 0, 0)

  const isThere = Math.floor(time / TUBE_CYCLE) % 2 === 0

  if (!isFound && isThere) {
    drawHangingThing(layer.ctx, time)
  }

  lightLayer(layer, [{ map, power, tint: TINT }])

  fillRect(
    layer.ctx,
    `rgba(226,216,255,${Math.min(1, power * 1.2)})`,
    TUBE.x,
    TUBE.y,
    TUBE.width,
    1,
  )

  ctx.globalCompositeOperation = 'lighter'
  ctx.drawImage(layer.canvas, spot.x, spot.y)
  ctx.globalCompositeOperation = 'source-over'
}

const createStage = (): Stage => ({
  vent: bakeCatVent(),
  map: bakeLamp(VENT, { x: TUBE.x + 3, y: TUBE.y + 1 }, TUBE.radius),
  layer: createLitLayer(VENT),
})

function tubePower(time: number): number {
  if (time < 0.18) {
    return 0.5
  }

  if (time < 0.5) {
    return 0
  }

  if (time < 2.6) {
    return 0.8 + Math.sin(time * 30) * 0.02
  }

  if (time < 2.8) {
    return 0
  }

  if (time < 3.1) {
    return 0.5
  }

  if (time > DEAD_AT) {
    return 0
  }

  return 0.3 * ((DEAD_AT - time) / (DEAD_AT - 3.1))
}

function drawHangingThing(ctx: Ctx, time: number): void {
  const sway = Math.round(Math.sin(time * 2.2) * 2)

  fillRect(ctx, SHAPE, 36, 9, 2, 4)
  fillRect(ctx, SHAPE, 36 + Math.floor(sway / 2), 13, 2, 3)
  fillRect(ctx, SHAPE, 36 + sway, 16, 2, 2)
}
