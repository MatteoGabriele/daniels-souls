import type { Cat } from '../cat'
import { isOnHindLegs, isPawBack } from '../catTap'
import type { TapScene } from '../crabTank'
import { drawCatPose } from './cat'

export function drawTappingCat(
  ctx: CanvasRenderingContext2D,
  cat: Cat,
  scene: TapScene,
  clock: number,
): void {
  if (!isOnHindLegs(scene)) {
    const isTailStill = (clock * 1.4) % 2 < 1
    const sitPose = isTailStill ? 'sit' : 'sitFlick'

    drawCatPose(ctx, cat, sitPose, clock)
  } else {
    const tapPose = isPawBack(scene) ? 'uprightBack' : 'upright'

    drawCatPose(ctx, cat, tapPose, clock)
  }
}
