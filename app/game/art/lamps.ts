import { addGlow, fillRect } from '#engine/pixel'

type Ctx = CanvasRenderingContext2D

const POLE = { body: '#2a2e38', light: '#4a505e' }
const HEIGHT = 46
const BULB = '#ffe2a0'

export const CAMPUS_LAMPS: number[] = [746, 908, 1084, 1218, 1400, 1528]

export const lampHeadY = (floor: number) => floor - HEIGHT + 2

export function drawLamp(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, POLE.body, x - 2, floor - 3, 5, 3)
  fillRect(ctx, POLE.body, x, floor - HEIGHT, 2, HEIGHT)
  fillRect(ctx, POLE.light, x, floor - HEIGHT, 1, HEIGHT)
  fillRect(ctx, POLE.body, x - 3, floor - HEIGHT - 1, 8, 2)
  fillRect(ctx, BULB, x - 2, floor - HEIGHT + 1, 6, 1)
  addGlow(ctx, 'rgba(255,200,120,.5)', x + 1, lampHeadY(floor), 12)
}
