import { fillRect } from '#engine/pixel'

type Ctx = CanvasRenderingContext2D

interface Peak {
  x: number
  height: number
  seed: number
}

interface Shades {
  rockLit: string
  rockShadow: string
  snowLit: string
  snowShadow: string
  snowTop: string
}

const SLOPE = 1.25
const SUMMIT_ROUNDING = 3

const PAIRS: Omit<Peak, 'seed'>[] = [
  { x: 140, height: 62 },
  { x: 362, height: 50 },
  { x: 572, height: 70 },
]

const FAR: Shades = {
  rockLit: '#24162a',
  rockShadow: '#120c1c',
  snowLit: '#9a7488',
  snowShadow: '#46405e',
  snowTop: '#c8a4b4',
}

const NEAR: Shades = {
  rockLit: '#1a1020',
  rockShadow: '#0b0814',
  snowLit: '#86647a',
  snowShadow: '#3a3652',
  snowTop: '#b0909e',
}

function ridgeNoise(seed: number, dx: number): number {
  return (
    Math.sin(dx * 0.31 + seed) * 1.6 +
    Math.sin(dx * 0.83 + seed * 2.3) * 0.9 +
    Math.sin(dx * 1.9 + seed * 5.1) * 0.5
  )
}

function heightAt(peak: Peak, dx: number): number {
  const distance = Math.abs(dx)

  let rounding: number

  if (distance < SUMMIT_ROUNDING) {
    rounding = (SUMMIT_ROUNDING - distance) ** 2 / (SUMMIT_ROUNDING * 2)
  } else {
    rounding = 0
  }

  const jag = ridgeNoise(peak.seed, dx) * Math.min(1, distance / 6)

  return Math.round(peak.height - distance * SLOPE - rounding + jag)
}

function snowDepth(peak: Peak, dx: number, height: number): number {
  const streak = Math.max(0, Math.sin(dx * 0.9 + peak.seed * 3)) ** 3 * peak.height * 0.16
  const snowLine = peak.height * 0.62 - streak + ridgeNoise(peak.seed + 4, dx) * 1.5

  return Math.round(height - snowLine)
}

function drawPeak(ctx: Ctx, peak: Peak, horizon: number, width: number, shades: Shades): void {
  const half = Math.ceil(peak.height / SLOPE) + 3
  const ridgeShift = Math.round(ridgeNoise(peak.seed + 9, 0))

  for (let dx = -half; dx <= half; dx++) {
    const height = heightAt(peak, dx)

    if (height <= 0) {
      continue
    }

    const x = (((peak.x + dx) % width) + width) % width
    const top = horizon - height
    const lit = dx > ridgeShift

    const rockColor = lit ? shades.rockLit : shades.rockShadow

    fillRect(ctx, rockColor, x, top, 1, height)

    const snow = Math.min(height, snowDepth(peak, dx, height))

    if (snow <= 0) {
      continue
    }

    const snowColor = lit ? shades.snowLit : shades.snowShadow

    fillRect(ctx, snowColor, x, top, 1, snow)

    if (lit) {
      fillRect(ctx, shades.snowTop, x, top, 1, 1)
    }

    if ((x + top) % 5 === 0 && snow > 3) {
      fillRect(ctx, rockColor, x, top + snow - 2, 1, 1)
    }
  }
}

export function drawMountains(ctx: Ctx, horizon: number, width: number): void {
  PAIRS.forEach((pair, i) => {
    const big: Peak = { ...pair, seed: i * 7 + 1 }

    const small: Peak = {
      x: pair.x - Math.round(pair.height * 0.66),
      height: Math.round(pair.height * 0.6),
      seed: i * 7 + 4,
    }

    drawPeak(ctx, big, horizon, width, FAR)
    drawPeak(ctx, small, horizon, width, NEAR)
  })
}
