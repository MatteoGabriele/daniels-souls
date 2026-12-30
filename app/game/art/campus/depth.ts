import { bakeFarCampus, drawFarCampus } from './farCampus'
import { bakeInterior, drawInterior } from './interior'
import { CUT_X } from './layout'

export interface CampusDepth {
  far: HTMLCanvasElement
  interior: HTMLCanvasElement
}

export const bakeCampusDepth = (): CampusDepth => ({
  far: bakeFarCampus(),
  interior: bakeInterior(),
})

export function drawCampusDepth(
  ctx: CanvasRenderingContext2D,
  depth: CampusDepth,
  viewX: number,
  clock: number,
): void {
  if (viewX > CUT_X) {
    return
  }

  drawFarCampus(ctx, depth.far, viewX, clock)
  drawInterior(ctx, depth.interior, viewX, clock)
}
