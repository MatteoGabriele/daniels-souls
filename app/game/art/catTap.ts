import type { Cat } from '../cat'
import { isOnHindLegs, isPawBack } from '../catTap'
import type { TapScene } from '../crabTank'
import { drawCatPose } from './cat'

export function drawTappingCat(ctx: CanvasRenderingContext2D, cat: Cat, scene: TapScene, clock: number): void {
  if (!isOnHindLegs(scene)) drawCatPose(ctx, cat, clock * 1.4 % 2 < 1 ? 'sit' : 'sitFlick', clock)
  else drawCatPose(ctx, cat, isPawBack(scene) ? 'uprightBack' : 'upright', clock)
}
