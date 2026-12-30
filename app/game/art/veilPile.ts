import { noise, smoothStep } from '#engine/math'
import { fillRect } from '#engine/pixel'
import { VEIL } from './veilShape'

function foldColor(wave: number): string {
  if (wave > 0.35) {
    return '#7e3c50'
  }

  return wave > -0.4 ? '#542c4c' : '#33203c'
}

export function drawPile(ctx: CanvasRenderingContext2D, dropTime: number): void {
  const landed = smoothStep((dropTime - 0.12) / 0.55)
  const settled = smoothStep((dropTime - 0.62) / 0.7)

  for (let col = 0; col < VEIL.width + 6; col++) {
    const along = col / (VEIL.width + 6)
    const bulk = Math.sin(Math.min(1, Math.max(0, along - 0.16) * 1.12 + 0.02) * Math.PI) ** 0.7
    const folds = Math.sin(col * 0.34) * 1.2 + Math.sin(col * 0.13 + 1) * 1.4

    const thickness = 11 - settled * 6 + folds * (0.6 + settled * 0.4)
    const least = landed > 0.5 ? 1 : 0
    const height = Math.max(least, Math.round(landed * bulk * thickness))

    for (let row = 0; row < height; row++) {
      const wave = Math.sin(col * 0.22 + row * 0.9 + Math.sin(col * 0.07) * 2)

      const color = row === height - 1 ? '#a85a54' : foldColor(wave)

      fillRect(ctx, color, VEIL.left - 1 + col, VEIL.floor - 1 - row, 1, 1)
    }
  }

  const puff = (dropTime - 0.5) / 0.9

  if (puff <= 0 || puff >= 1) {
    return
  }

  for (let i = 0; i < 26; i++) {
    const start = VEIL.left + noise(i * 3.3) * VEIL.width
    const drift = (noise(i * 7.1) - 0.5) * 18 * puff
    const x = start + drift

    fillRect(
      ctx,
      `rgba(200,180,170,${((1 - puff) * 0.35).toFixed(2)})`,
      x,
      VEIL.floor - 6 - noise(i * 5.9) * 16 * Math.sqrt(puff),
      1,
      1,
    )
  }
}
