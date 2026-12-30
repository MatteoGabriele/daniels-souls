import { noise } from '#engine/math'
import { fillRect } from '#engine/pixel'
import { DRAUGHT_FROM, draughtStrength, twirlStrength } from '../draught'
import { sewerHatch } from '../level'
import type { World } from '../world'
import { drawTwirls } from './dustTwirls'
import { viewport } from '../viewport'

const DUST = { specks: 16, top: 112, bottom: 154, slow: 45, fast: 95 }
const DUST_END = sewerHatch.x + 14

export function drawDraught(ctx: CanvasRenderingContext2D, world: World): void {
  const strength = draughtStrength(world)

  if (strength === 0) {
    return
  }

  const { cameraX, clock } = world
  const span = viewport.width + 20

  drawTwirls(ctx, world.draught.twirls, twirlStrength(world), DUST_END)

  for (let i = 0; i < DUST.specks; i++) {
    const speed = DUST.slow + noise(i + 40) * (DUST.fast - DUST.slow)
    const along = noise(i * 3.7) * span * 3 - clock * speed - cameraX
    const x = Math.round(cameraX - 10 + (((along % span) + span) % span))

    if (x < DUST_END || x > DRAUGHT_FROM) {
      continue
    }

    const height = noise(i * 5.3) * (DUST.bottom - DUST.top)
    const sway = Math.sin(clock * 1.4 + i) * 3
    const y = Math.round(DUST.top + height + sway)

    fillRect(
      ctx,
      `rgba(190,190,185,${(strength * (0.12 + noise(i + 9) * 0.2)).toFixed(2)})`,
      x,
      y,
      1,
      1,
    )
  }
}
