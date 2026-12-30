import { noise } from '#engine/math'
import { addGlow, fillRect } from '#engine/pixel'
import { DESK, FLOOR, LAMP, MACHINE, MACHINES, TERMINAL } from './layout'

type Ctx = CanvasRenderingContext2D

const SPIN = { every: 5.5, time: 2.2, rate: 1.6 }
const DUST = { count: 110, reach: 20, height: DESK.top - LAMP.y - 3 }

export function drawTapeRoomLife(ctx: Ctx, clock: number): void {
  MACHINES.forEach((x, i) => drawReels(ctx, x, clock + i * 2.3, i))
  drawTerminal(ctx, clock)
  addGlow(ctx, 'rgba(255,190,100,.3)', LAMP.x - 3, LAMP.y + 5, 18, 0.8)
  addGlow(ctx, 'rgba(255,170,80,.16)', LAMP.x - 3, DESK.top, 40, 0.7)
  drawDust(ctx, clock)
}

function drawReels(ctx: Ctx, x: number, time: number, seed: number): void {
  const round = Math.floor(time / SPIN.every)
  const age = time % SPIN.every
  const turns = (round * SPIN.time + Math.min(age, SPIN.time)) * SPIN.rate
  const isSpinning = age < SPIN.time
  const top = FLOOR - MACHINE.height

  for (const [dy, way] of [
    [7, 1],
    [16, 1.3],
  ] as const) {
    for (let i = 0; i < 3; i++) {
      const angle = (turns * way + i / 3) * Math.PI * 2 + seed

      fillRect(
        ctx,
        '#8a8f98',
        x + 6 + Math.cos(angle) * 2.4,
        top + dy + Math.sin(angle) * 2.4,
        1,
        1,
      )
    }

    fillRect(ctx, '#565c66', x + 6, top + dy, 1, 1)
  }

  const lampColor = isSpinning ? '#c88a38' : '#4a3418'

  fillRect(ctx, lampColor, x + 11, top + 3, 1, 1)

  if (isSpinning && noise(Math.floor(time * 7)) > 0.4) {
    fillRect(ctx, '#7ab4c0', x + 11, top + 5, 1, 1)
  }
}

function drawTerminal(ctx: Ctx, clock: number): void {
  const { x, y } = TERMINAL
  const page = Math.floor(clock * 0.5)

  for (let line = 0; line < 2; line++) {
    const lineLength = 2 + Math.floor(noise(page + line * 5) * 5)

    fillRect(ctx, '#a86a24', x + 2, y + 2 + line * 2, lineLength, 1)
  }

  if (clock % 1.2 < 0.6) {
    fillRect(ctx, '#ffb45a', x + 2, y + 6, 1, 1)
  }

  addGlow(ctx, 'rgba(255,160,70,.22)', x + 5, y + 4, 10, 0.7)
}

function drawDust(ctx: Ctx, clock: number): void {
  for (let i = 0; i < DUST.count; i++) {
    const start = noise(i + 20) * DUST.height
    const speed = 0.7 + noise(i + 60) * 1.1
    const fallen = (start + clock * speed) % DUST.height
    const share = fallen / DUST.height
    const aside = (noise(i + 0.4) * 2 - 1) * DUST.reach * (0.35 + share * 0.65)
    const light = Math.sin(share * Math.PI) * (1 - (Math.abs(aside) / DUST.reach) * 0.7)

    ctx.globalAlpha = (0.05 + noise(i + 90) ** 4 * 0.22) * light

    fillRect(
      ctx,
      '#ffd8a0',
      LAMP.x - 3 + aside + Math.sin(clock * 0.3 + i) * 1.5,
      LAMP.y + 4 + fallen,
      1,
      1,
    )
  }

  ctx.globalAlpha = 1
}
