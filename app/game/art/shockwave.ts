import { fillRect } from '#engine/pixel'
import type { Shockwave } from '../entities'

type Ctx = CanvasRenderingContext2D

interface WaveColors {
  rock: string
  shade: string
  edge: string
  crack: string
}

const ENEMY: WaveColors = { rock: '#6a5068', shade: '#3a2a3c', edge: '#ff6a9a', crack: '#ff9ad0' }

const FRIENDLY: WaveColors = {
  rock: '#7a6a50',
  shade: '#40362a',
  edge: '#ffe27a',
  crack: '#ffffff',
}

const HALF_WIDTH = 4
const PEAK = 5
const CRACK_LENGTH = 16
const CHIPS = 3

export function drawShockwave(ctx: Ctx, wave: Shockwave, clock: number): void {
  const colors = wave.friendly ? FRIENDLY : ENEMY
  const center = wave.x - wave.direction * 2
  const half = Math.round(HALF_WIDTH * wave.scale)
  const peak = Math.round(PEAK * wave.scale)

  drawCrack(ctx, wave, center, half, colors)
  drawHump(ctx, center, wave.y, half, peak, clock, colors)
  drawChips(ctx, wave, center, peak, colors)
}

function drawHump(
  ctx: Ctx,
  center: number,
  floor: number,
  half: number,
  peak: number,
  clock: number,
  colors: WaveColors,
): void {
  for (let i = -half; i <= half; i++) {
    const isShaking = Math.sin(clock * 30 + i * 1.7) > 0.4
    const bounce = isShaking ? 1 : 0

    const height = Math.max(
      1,
      Math.round(peak * Math.cos((i / (half + 1)) * (Math.PI / 2))) + bounce,
    )

    const x = center + i

    fillRect(ctx, colors.shade, x, floor - height, 1, height)

    if (height > 2) {
      fillRect(ctx, colors.rock, x, floor - height, 1, height - 2)
    }

    fillRect(ctx, colors.edge, x, floor - height, 1, 1)
  }
}

function drawChips(
  ctx: Ctx,
  wave: Shockwave,
  center: number,
  peak: number,
  colors: WaveColors,
): void {
  const count = Math.round(CHIPS * wave.scale)

  for (let k = 0; k < count; k++) {
    const phase = (wave.time * 3.5 + k / count) % 1
    const x = center - wave.direction * (2 + phase * 9)
    const y = wave.y - peak - Math.sin(phase * Math.PI) * 7

    const chipColor = k % 2 ? colors.edge : colors.rock

    fillRect(ctx, chipColor, x, y, 2, 2)
  }
}

function drawCrack(
  ctx: Ctx,
  wave: Shockwave,
  center: number,
  half: number,
  colors: WaveColors,
): void {
  const reach = Math.round(CRACK_LENGTH * wave.scale)
  const length = Math.min(reach, Math.floor(wave.time * 135))

  for (let s = half; s < length; s++) {
    ctx.globalAlpha = 1 - s / reach

    const jag = (s >> 2) % 2

    fillRect(ctx, colors.crack, center - wave.direction * s, wave.y - 1 + jag, 1, 1)
  }

  ctx.globalAlpha = 1
}
