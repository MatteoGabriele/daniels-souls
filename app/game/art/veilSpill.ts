import { noise, smoothStep } from '#engine/math'
import { addGlow, fillRect } from '#engine/pixel'
import { looseContact } from '../looseContact'
import { VEIL } from './veilShape'

export function drawVeilSpill(
  ctx: CanvasRenderingContext2D,
  dropTime: number,
  clock: number,
): void {
  const hidden = 1 - smoothStep(dropTime / 0.4)

  if (hidden <= 0) {
    return
  }

  const power = hidden * (0.8 + looseContact(clock) * 0.2)

  for (let dy = 0; dy < VEIL.height; dy++) {
    const pink = Math.exp(-(((dy - 28) / 30) ** 2))
    const green = Math.exp(-(((dy - 96) / 22) ** 2))
    const gap = 0.75 + Math.sin(dy * 0.21) * 0.25

    fillRect(
      ctx,
      `rgba(255,120,185,${(pink * gap * 0.75 * power).toFixed(2)})`,
      VEIL.left + VEIL.width,
      VEIL.top + dy,
      1,
      1,
    )

    fillRect(
      ctx,
      `rgba(110,255,200,${(green * gap * 0.7 * power).toFixed(2)})`,
      VEIL.left - 1,
      VEIL.top + dy,
      1,
      1,
    )
  }

  for (let dx = 0; dx < VEIL.width; dx++) {
    const isAtHook = Math.abs(((dx + 5) % VEIL.hooks) - VEIL.hooks / 2) < 3
    const sag = isAtHook ? 1 : 0

    if (sag) {
      fillRect(
        ctx,
        `rgba(255,130,190,${(Math.sin((dx / VEIL.width) * Math.PI) * 0.7 * power).toFixed(2)})`,
        VEIL.left + dx,
        VEIL.top - 1,
        1,
        1,
      )
    }

    const isGreen = dx < 34

    const spillRgb = isGreen ? '110,255,200' : '255,120,185'
    const strength = isGreen ? 0.6 : 0.4

    fillRect(
      ctx,
      `rgba(${spillRgb},${(strength * power * (0.7 + noise(dx) * 0.3)).toFixed(2)})`,
      VEIL.left + dx,
      VEIL.floor - 1,
      1,
      1,
    )
  }

  addGlow(ctx, 'rgba(255,80,165,.4)', VEIL.left + VEIL.width + 2, VEIL.top + 28, 36, power)

  addGlow(
    ctx,
    'rgba(255,80,165,.4)',
    VEIL.left + VEIL.width / 2 + 6,
    VEIL.top - 4,
    30,
    0.45 * power,
  )

  addGlow(ctx, 'rgba(60,240,170,.4)', VEIL.left + 14, VEIL.floor, 24, 0.5 * power)
}
