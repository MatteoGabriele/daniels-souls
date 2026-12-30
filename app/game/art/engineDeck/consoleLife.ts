import { addGlow, drawText, fillRect } from '#engine/pixel'
import { AUDIT, CONSOLE, TIN } from './layout'

type Ctx = CanvasRenderingContext2D

const COUNT = { first: 847, period: 4, limit: 150 }
const MOTH = { period: 9, flight: 3, rise: 50 }
const SCOPE = { x: CONSOLE.x + 6, y: CONSOLE.top - 19, width: 15 }

export function drawConsoleLife(ctx: Ctx, clock: number): void {
  for (let i = 0; i < SCOPE.width; i++) {
    const wave = Math.sin(i * 0.9 + clock * 5) * 3
    const swell = Math.sin(i * 0.3 + clock)

    fillRect(ctx, '#58f0c0', SCOPE.x + i, SCOPE.y + wave * swell, 1, 1)
  }

  addGlow(ctx, 'rgba(70,230,190,.35)', SCOPE.x + 7, SCOPE.y, 14, 0.7)

  const count = COUNT.first + (Math.floor(clock / COUNT.period) % COUNT.limit)

  drawText(ctx, String(count), AUDIT.x + 4, AUDIT.y + 12, '#ff5040')
  drawMoth(ctx, clock % MOTH.period)
}

function drawMoth(ctx: Ctx, time: number): void {
  if (time > MOTH.flight) {
    return
  }

  const progress = time / MOTH.flight
  const x = TIN.x + 4 + Math.sin(time * 5) * 5 * progress
  const y = TIN.y - 8 - progress * MOTH.rise
  const open = Math.floor(time * 14) % 2

  ctx.globalAlpha = Math.min(1, (1 - progress) * 4)
  fillRect(ctx, '#c8b898', x, y, 1, 2)

  const wingSides = [-1, 1]

  for (const side of wingSides) {
    fillRect(ctx, '#a89878', x + side * (1 + open), y - open, 1, 1)
  }

  ctx.globalAlpha = 1
}
