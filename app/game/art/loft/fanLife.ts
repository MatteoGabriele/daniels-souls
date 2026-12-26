import { fillEllipse, fillRect } from '../../pixel'
import type { World } from '../../world'
import { AIR_FANS, MAIN_FAN, ROOM } from './layout'
import { fanBack } from './lightLife'

type Ctx = CanvasRenderingContext2D

const MAIN_RADIUS = MAIN_FAN.radius
const RIBBON = ['#d8d0bc', '#c8683e']

export function drawFans(ctx: Ctx, { fan, clock, save }: World, left: number, right: number): void {
  for (const [i, spot] of [...AIR_FANS, MAIN_FAN].entries()) {
    if (spot.x < left || spot.x > right) continue
    drawBlades(ctx, spot, fan.angle * (i % 2 ? -1 : 1) + i)
    drawRibbons(ctx, spot, clock, save.ventsOn)
  }
}

function drawBlades(ctx: Ctx, { x, y, radius }: typeof MAIN_FAN, angle: number): void {
  const blades = radius === MAIN_RADIUS ? 6 : 5
  fillEllipse(ctx, x, y, radius, radius, fanBack(radius))
  if (radius === MAIN_RADIUS) fillEllipse(ctx, x, y - 2, radius - 5, radius - 7, '#34789f')
  for (let blade = 0; blade < blades; blade++) {
    const turn = angle + (blade / blades) * Math.PI * 2
    for (let reach = 4; reach < radius; reach++) {
      const half = 0.16 + (reach / radius) * 0.24
      const step = 0.6 / reach
      for (let spread = -half; spread <= half; spread += step) {
        fillRect(ctx, spread < -half * 0.6 ? '#7f9db2' : radius === MAIN_RADIUS ? '#142230' : '#3a4e5e', x + Math.cos(turn + spread + reach * 0.008) * reach, y + Math.sin(turn + spread + reach * 0.008) * reach, 1, 1)
      }
    }
  }
  fillEllipse(ctx, x, y, 3, 3, '#0a1018')
  fillEllipse(ctx, x, y, 2, 2, '#4c6070')
  fillRect(ctx, '#8aa4b4', x - 1, y - 1, 2, 1)
  for (let ring = radius - 4; ring > 5; ring -= 5) for (let i = 0; i < ring * 6; i++) fillRect(ctx, 'rgba(16,24,34,.7)', x + Math.cos(i / ring) * ring, y + Math.sin(i / ring) * ring, 1, 1)
  for (const turn of [0, Math.PI / 2]) for (let i = -radius; i < radius; i++) fillRect(ctx, 'rgba(16,24,34,.7)', x + Math.cos(turn) * i, y + Math.sin(turn) * i, 1, 1)
}

function drawRibbons(ctx: Ctx, { x, y, radius }: typeof MAIN_FAN, clock: number, flowing: boolean): void {
  for (let i = 0; i < 2; i++) {
    const from = { x: x - radius * 0.3 + i * radius * 0.6, y: y + 3 }
    for (let step = 0; step < Math.min(9, radius - 4); step++) {
      const wave = Math.sin(clock * 12 + step * 0.8 + i) * (step / 5)
      const px = flowing ? from.x + step * 1.6 : from.x + Math.sin(i * 3 + step * 0.4) * 0.6
      const py = flowing ? from.y + wave : from.y + step
      if (py < ROOM.back) fillRect(ctx, RIBBON[i % 2] ?? '#d8d0bc', px, py, flowing ? 2 : 1, 1)
    }
  }
}
