import { drawSprite, mixColor, type Palette, shrinkSprite, type SpriteRows } from '#engine/pixel'
import { createCanvas } from './backdrop'
import type { RowLayout } from './backRowLayout'
import { COURIER_FRAMES, COURIER_PALETTE } from './courier'
import { PULL_REQUEST, PULL_REQUEST_COLORS } from './pullRequest'
import { WORKSTATION, WORKSTATION_PALETTE } from './seatedAgent'

export interface Look {
  frames: SpriteRows[]
  dark: Palette
  lit: Palette
}

export interface RowArt {
  top: number
  desk: SpriteRows
  dark: HTMLCanvasElement
  reveals: HTMLCanvasElement[]
  cone: HTMLCanvasElement
  tube: string
  courier: Look
  pullRequest: SpriteRows
  pullRequestColors: Palette
}

const DARK_FOG = '#030406'
const LIT_FOG = '#080c16'
const BACK_TIE = '#3a4250'

const HAZE = '#10141e'
const TUBE = '#e8f0ff'

const darkFog = (row: RowLayout) => 0.86 + row.index * 0.02
const darkTone = (row: RowLayout) => mixColor(DARK_FOG, '#080a10', row.haze)
const litFog = (row: RowLayout) => 0.3 + row.haze * 0.55
const litTone = (row: RowLayout) => mixColor(LIT_FOG, HAZE, row.haze)

function fogged(palette: Palette, toward: string, amount: number): Palette {
  return Object.fromEntries(
    Object.entries(palette).map(([key, color]) => [key, mixColor(color, toward, amount)]),
  )
}

function bakeDesks(
  row: RowLayout,
  desk: SpriteRows,
  top: number,
  height: number,
  toward: string,
  amount: number,
): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(row.right - row.left, height)
  const palette = fogged({ ...WORKSTATION_PALETTE, t: BACK_TIE }, toward, amount)

  for (const spot of row.desks) {
    drawSprite(ctx, desk, palette, spot.x - row.left, row.floor - desk.length - top)
  }

  return canvas
}

function bakeReveal(lit: HTMLCanvasElement, row: RowLayout, x: number): HTMLCanvasElement {
  const width = row.reach * 2
  const [canvas, ctx] = createCanvas(width, lit.height)

  ctx.drawImage(lit, x - row.reach - row.left, 0, width, lit.height, 0, 0, width, lit.height)

  const fade = ctx.createLinearGradient(0, 0, width, 0)

  fade.addColorStop(0, 'rgba(0,0,0,0)')
  fade.addColorStop(0.5, 'rgba(0,0,0,1)')
  fade.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.globalCompositeOperation = 'destination-in'
  ctx.fillStyle = fade
  ctx.fillRect(0, 0, width, lit.height)

  return canvas
}

function bakeCone(row: RowLayout): HTMLCanvasElement {
  const width = row.reach * 2
  const height = row.floor - row.ceiling
  const [canvas, ctx] = createCanvas(width, height)
  const strength = 0.07 * row.light

  for (let y = 0; y < height; y++) {
    const t = y / height
    const span = Math.max(2, Math.round(row.reach * (0.25 + 1.75 * t)))

    ctx.fillStyle = `rgba(150,180,230,${(strength * (1 - t * 0.7)).toFixed(3)})`
    ctx.fillRect(Math.round((width - span) / 2), y, span, 1)
  }

  return canvas
}

export function bakeRow(row: RowLayout): RowArt {
  const desk = shrinkSprite(WORKSTATION, row.scale)
  const top = row.floor - desk.length - 2
  const height = desk.length + 5
  const lit = bakeDesks(row, desk, top, height, litTone(row), litFog(row))

  return {
    top,
    desk,
    dark: bakeDesks(row, desk, top, height, darkTone(row), darkFog(row)),
    reveals: row.lamps.map((lamp) => bakeReveal(lit, row, lamp.x)),
    cone: bakeCone(row),
    tube: mixColor(TUBE, HAZE, 1 - row.light),
    courier: {
      frames: COURIER_FRAMES.map((frame) => shrinkSprite(frame, row.scale)),
      dark: fogged(COURIER_PALETTE, darkTone(row), darkFog(row) - 0.1),
      lit: fogged(COURIER_PALETTE, litTone(row), litFog(row)),
    },
    pullRequest: shrinkSprite(PULL_REQUEST, Math.max(0.45, row.scale)),
    pullRequestColors: fogged(PULL_REQUEST_COLORS, HAZE, 0.3 + row.haze * 0.5),
  }
}
