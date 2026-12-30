import { addGlow, fillRect } from '#engine/pixel'
import { LEFT, LOOM, RISER, RISER_X, ROOF, SCREENS, strandX, strandY, TRAY_Y } from './layout'

type Ctx = CanvasRenderingContext2D

const LOOM_LEFT = LEFT + 10
const PULSE = { from: LEFT + 102, speed: 46, gap: 37, travel: 200 }

export function drawCables(ctx: Ctx): void {
  drawRiser(ctx)

  for (let x = LEFT + 8; x < RISER_X; x += 24) {
    fillRect(ctx, '#3a3c40', x, ROOF, 1, 9)
  }

  LOOM.forEach((color, i) => {
    fillRect(ctx, color, strandX(i), 0, 1, strandY(i))
    fillRect(ctx, color, LOOM_LEFT + i, strandY(i), strandX(i) - LOOM_LEFT - i + 1, 1)
  })

  for (let y = 26; y < ROOF; y += 16) {
    fillRect(ctx, '#e8c02a', RISER_X - 7, y, 13, 1)
  }

  fillRect(ctx, '#2a3040', RISER_X - 2, TRAY_Y + 5, 4, 17)
  fillRect(ctx, '#3a7ae0', RISER_X - 1, TRAY_Y, 1, 22)
  fillRect(ctx, '#2c5cb0', RISER_X, TRAY_Y, 1, 22)
  fillRect(ctx, '#70747c', LEFT + 6, TRAY_Y + 6, RISER_X - LEFT - 10, 1)
  fillRect(ctx, '#3a3c40', LEFT + 6, TRAY_Y + 7, RISER_X - LEFT - 10, 1)

  SCREENS.slice(0, 4).forEach(({ x, y }, i) => {
    fillRect(ctx, LOOM[i] ?? '#8a8f9c', x + 5 + i, TRAY_Y + 8, 1, y - TRAY_Y - 8)
    fillRect(ctx, LOOM[i + 2] ?? '#8a8f9c', x + 8 + (i % 2), TRAY_Y + 8, 1, y - TRAY_Y - 8)
  })
}

function drawRiser(ctx: Ctx): void {
  fillRect(ctx, '#050609', RISER.left, 0, RISER.right - RISER.left, ROOF)
  fillRect(ctx, '#23262e', RISER_X - 9, 0, 19, ROOF + 2)

  const riserEdges = [RISER_X - 9, RISER_X + 9]

  for (const x of riserEdges) {
    fillRect(ctx, '#6a707e', x, 0, 1, ROOF + 2)
  }

  fillRect(ctx, '#8a909c', RISER_X - 11, ROOF - 1, 23, 2)

  for (let y = 18; y < ROOF; y += 16) {
    fillRect(ctx, '#4a505c', RISER_X - 8, y, 17, 2)
  }
}

export function drawCableLights(ctx: Ctx, clock: number): void {
  LOOM.forEach((_, i) => {
    const along = (clock * PULSE.speed + i * PULSE.gap) % PULSE.travel
    const across = strandX(i) - PULSE.from
    const x = along < across ? PULSE.from + along : strandX(i)
    let y: number

    if (along < across) {
      y = strandY(i)
    } else {
      y = strandY(i) - along + across
    }

    fillRect(ctx, '#c8fff0', x, y, 1, 1)
    addGlow(ctx, 'rgba(90,220,255,.5)', x, y, 4, 0.8)
  })
}
