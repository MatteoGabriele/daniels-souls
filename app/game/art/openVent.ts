import { addGlow, fillRect } from '#engine/pixel'
import { denVent } from '../level'

const { x, y } = denVent
const DUCT = 60

export function drawOpenVent(ctx: CanvasRenderingContext2D, clock: number): void {
  const top = y - 14
  const frame = '#b8ecd8'
  const slat = '#5fae96'

  fillRect(ctx, '#04070b', x - DUCT, top, DUCT + 3, 14)

  for (let dx = 0; dx < DUCT; dx++) {
    const fade = (1 - dx / DUCT) * 0.5

    fillRect(ctx, `rgba(110,220,190,${fade.toFixed(2)})`, x - dx, y - 1, 1, 1)
    fillRect(ctx, `rgba(110,220,190,${(fade * 0.6).toFixed(2)})`, x - dx, top, 1, 1)

    if (dx % 9 === 4) {
      fillRect(ctx, `rgba(110,220,190,${(fade * 0.5).toFixed(2)})`, x - dx, top, 1, 14)
    }
  }

  fillRect(ctx, frame, x, top - 2, 4, 2)
  fillRect(ctx, frame, x + 4, top - 16, 1, 15)

  for (let row = 0; row < 14; row += 2) {
    fillRect(ctx, slat, x + 5, top - 16 + row, 2, 1)
  }

  addGlow(ctx, 'rgba(60,230,170,.45)', x, y - 7, 26, 0.7 + Math.sin(clock * 3) * 0.08)
}
