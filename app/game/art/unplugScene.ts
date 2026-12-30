import { fillEllipse, fillRect } from '#engine/pixel'
import { mainPlug } from '../level'
import { drawDaniel, LOOK_COLORS, type Look } from '../sprites'
import type { UnplugPose } from '../unplug'
import { drawLimb, drawLooseSword } from './sword'

type Ctx = CanvasRenderingContext2D

const SHOULDER_DROP = 8.5

export function drawUnplugSword(ctx: Ctx, pose: UnplugPose): void {
  const sword = pose.sword

  if (!sword) {
    return
  }

  if (sword.planted) {
    fillEllipse(ctx, sword.x, sword.y, 6, 1, 'rgba(0,0,0,.5)')
  }

  drawLooseSword(ctx, sword.x, sword.y, sword.spin, sword.planted)
}

export function drawUnplugDaniel(ctx: Ctx, pose: UnplugPose, look: Look): void {
  const palette = LOOK_COLORS[look]
  const lift = mainPlug.y - pose.y

  fillEllipse(ctx, pose.x, mainPlug.y, Math.max(2, 5 - lift / 10), 1, 'rgba(0,0,0,.35)')

  const hands = pose.hands
  const base = { x: pose.x, y: pose.y, facing: 1, legs: pose.legs, look, palette }

  if (!hands) {
    drawDaniel(ctx, { ...base, arm: 'rest' })

    return
  }

  const sleeve = palette.k ?? '#000'
  const skin = palette.s ?? '#fff'
  const shoulderY = pose.y - SHOULDER_DROP
  const backHand = { x: hands.x - 2, y: hands.y + 1 }

  drawLimb(ctx, { x: pose.x - 1.5, y: shoulderY }, backHand, sleeve, skin)
  drawDaniel(ctx, { ...base, arm: 'grip' })
  drawLimb(ctx, { x: pose.x + 2.5, y: shoulderY }, hands, palette.K ?? sleeve, skin)
  fillRect(ctx, skin, hands.x, hands.y, 1, 1)
  fillRect(ctx, skin, backHand.x, backHand.y, 1, 1)
}
