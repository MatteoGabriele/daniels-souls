import { fillRect, mixColor } from '../../pixel'

type Ctx = CanvasRenderingContext2D

export const STEEL = ['#1a2430', '#33424f', '#52667a', '#7d94a8', '#a9c0d0', '#6b8194', '#445666', '#26333f']
export const COPPER = ['#2a140c', '#6a3420', '#a85a34', '#d88a54', '#a85a34', '#5e2e1c']
export const PETROL = ['#0a1c26', '#164052', '#24647a', '#3c8ea2', '#24647a', '#123444']
export const IRON = ['#0e1318', '#242c34', '#3a4550', '#56646f', '#3a4550', '#1c232a']

function toneAt(ramp: string[], share: number): string {
  const at = Math.max(0, Math.min(ramp.length - 1.001, share * (ramp.length - 1)))
  return mixColor(ramp[Math.floor(at)] ?? '#000000', ramp[Math.floor(at) + 1] ?? '#000000', Math.round((at % 1) * 3) / 3)
}

export function drawPipe(ctx: Ctx, x: number, y: number, length: number, size: number, ramp: string[], upright = false): void {
  for (let i = 0; i < size; i++) {
    const color = toneAt(ramp, (i + 0.5) / size)
    if (upright) fillRect(ctx, color, x + i, y, 1, length)
    else fillRect(ctx, color, x, y + i, length, 1)
  }
}

export function drawFlange(ctx: Ctx, x: number, y: number, size: number, ramp: string[], upright = false): void {
  if (upright) {
    drawPipe(ctx, x - 1, y, 3, size + 2, ramp, true)
    fillRect(ctx, 'rgba(0,0,0,.4)', x - 1, y + 3, size + 2, 1)
    return
  }
  drawPipe(ctx, x, y - 1, 3, size + 2, ramp)
  fillRect(ctx, 'rgba(0,0,0,.4)', x + 3, y - 1, 1, size + 2)
}

export function drawGrate(ctx: Ctx, x: number, y: number, width: number, height: number): void {
  fillRect(ctx, '#0a0f14', x, y, width, height)
  fillRect(ctx, '#5c7082', x, y, width, 1)
  for (let dy = 2; dy < height - 1; dy += 2) fillRect(ctx, '#3c4c5a', x + 1, y + dy, width - 2, 1)
}

export function drawCable(ctx: Ctx, from: { x: number; y: number }, to: { x: number; y: number }, sag: number, color: string): void {
  const steps = Math.ceil(Math.abs(to.x - from.x) + Math.abs(to.y - from.y))
  for (let i = 0; i <= steps; i++) {
    const share = i / steps
    fillRect(ctx, color, from.x + (to.x - from.x) * share, from.y + (to.y - from.y) * share + Math.sin(share * Math.PI) * sag, 1, 1)
  }
}

export function drawLightCone(ctx: Ctx, x: number, top: number, bottom: number, from: number, to: number, rgb: string, alpha: number): void {
  ctx.globalCompositeOperation = 'lighter'
  for (let y = top; y < bottom; y += 2) {
    const share = (y - top) / (bottom - top)
    const half = from + (to - from) * share
    const strength = alpha * (1 - share * 0.75)
    fillRect(ctx, `rgba(${rgb},${(strength * 0.5).toFixed(3)})`, x - half, y, half * 2, 2)
    fillRect(ctx, `rgba(${rgb},${(strength * 0.5).toFixed(3)})`, x - half * 0.6, y, half * 1.2, 2)
  }
  ctx.globalCompositeOperation = 'source-over'
}
