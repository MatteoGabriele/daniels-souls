import { drawHousing, drawKeyWell } from './housing'
import { drawKey } from './keys'
import { PAD_KEYS } from './layout'

export function drawKeyPad(ctx: CanvasRenderingContext2D): void {
  drawHousing(ctx)
  drawKeyWell(ctx)
  PAD_KEYS.forEach((key, i) => drawKey(ctx, key, i + 1))
}
