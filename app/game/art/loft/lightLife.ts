import { noise } from '#engine/math'
import { addGlow, fillRect } from '#engine/pixel'
import type { World } from '../../world'
import { BULBS, MAIN_FAN, ROOM, TANK, TUBES } from './layout'
import { drawLightCone } from './props'

type Ctx = CanvasRenderingContext2D

const TUBE_Y = 68
const SPAN = (BULBS.right - BULBS.left) / BULBS.spans

const hangAt = (x: number) =>
  BULBS.y + Math.round(Math.sin((((x - BULBS.left) % SPAN) / SPAN) * Math.PI) * BULBS.sag)

export function drawTubes(ctx: Ctx, clock: number): void {
  for (const { x, seed } of TUBES) {
    const power = tubePower(clock, seed)
    const tubeColor = power > 0 ? '#e4f6ff' : '#3a4a58'

    fillRect(ctx, tubeColor, x - 12, TUBE_Y, 24, 1)

    if (power <= 0) {
      continue
    }

    addGlow(ctx, 'rgba(150,200,240,.4)', x, TUBE_Y + 1, 20, power)
    drawLightCone(ctx, x, TUBE_Y + 1, ROOM.floor, 12, 40, '110,160,210', 0.16 * power)
  }
}

function tubePower(clock: number, seed: number): number {
  const cycle = (clock + seed * 1.7) % 9

  if (cycle > 6.2 && cycle < 7.6) {
    if (noise(Math.floor(clock * 16) + seed) > 0.55) {
      return 0.7
    }

    return 0
  }

  if (cycle > 7.6 && cycle < 8.3) {
    return 0
  }

  return 0.85 + noise(Math.floor(clock * 10) + seed) * 0.15
}

export function drawBulbs(ctx: Ctx, clock: number, left: number, right: number): void {
  const cableStart = Math.max(BULBS.left, left)
  const cableEnd = Math.min(BULBS.right, right)

  for (let x = cableStart; x < cableEnd; x++) {
    fillRect(ctx, '#0c141c', x, hangAt(x), 1, 1)
  }

  for (let x = BULBS.left + 7, i = 0; x < BULBS.right; x += BULBS.gap, i++) {
    if (x < left || x > right) {
      continue
    }

    const y = hangAt(x) + 1

    fillRect(ctx, '#1c2630', x, y, 2, 1)
    fillRect(ctx, '#ffdc9c', x, y + 1, 2, 2)
    addGlow(ctx, 'rgba(255,176,90,.55)', x + 1, y + 2, 8, 0.6 + Math.sin(clock * 1.1 + i) * 0.08)
  }
}

export function drawFloorShine(ctx: Ctx, clock: number, anger: number): void {
  ctx.globalCompositeOperation = 'lighter'

  const color = anger > 0.6 ? '200,60,50' : '60,180,200'

  for (let y = ROOM.back; y < ROOM.front; y++) {
    const spread = (y - ROOM.back) * 2.4
    const wobble = Math.sin(y * 1.7 + clock * 1.8) * 3

    fillRect(
      ctx,
      `rgba(${color},.1)`,
      TANK.left - spread + wobble,
      y,
      TANK.right - TANK.left + spread * 2,
      1,
    )
  }

  ctx.globalCompositeOperation = 'source-over'
}

export function drawFanLight(ctx: Ctx, { fan, clock }: World): void {
  const { x, y } = MAIN_FAN
  const flicker = 0.9 + Math.sin(fan.angle * 6) * 0.1 + Math.sin(clock * 0.7) * 0.04

  addGlow(ctx, 'rgba(90,160,230,.4)', x, y, 44, 0.7 * flicker)
  ctx.globalCompositeOperation = 'lighter'

  for (let beam = 0; beam < 6; beam++) {
    const turn = fan.angle + (beam / 6) * Math.PI * 2 + 0.5
    const lean = Math.cos(turn) * 22

    if (Math.sin(turn) < -0.3) {
      continue
    }

    for (let row = y; row < ROOM.floor; row += 2) {
      const share = (row - y) / (ROOM.floor - y)

      fillRect(
        ctx,
        `rgba(100,165,230,${(0.1 * (1 - share * 0.6)).toFixed(3)})`,
        x + lean * (0.4 + share) - 3 - share * 5,
        row,
        6 + share * 10,
        2,
      )
    }
  }

  ctx.globalCompositeOperation = 'source-over'
}

export const fanBack = (radius: number) => (radius === MAIN_FAN.radius ? '#245a80' : '#0f2536')
