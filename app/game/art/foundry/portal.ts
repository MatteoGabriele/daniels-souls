import { addGlow, fillRect, mixColor } from '#engine/pixel'
import { createCanvas } from '../backdrop'
import type { Terrace } from './layout'

type Ctx = CanvasRenderingContext2D

export interface PortalArt {
  left: number
  top: number
  depth: number
  image: HTMLCanvasElement
}

interface Tones {
  rock: string
  lit: string
  frame: string
}

const FRAME = 2
const HEADROOM = 3
const DARK = '#04060a'
const LAMP = '#c8dcff'
const scaled = (size: number, { scale }: Terrace) => Math.max(1, Math.round(size * scale))

export function bakePortal(
  terrace: Terrace,
  left: number,
  right: number,
  agentHeight: number,
  { rock, lit, frame }: Tones,
): PortalArt {
  const height = Math.max(agentHeight + HEADROOM + FRAME * 2, scaled(30, terrace))
  const depth = scaled(22, terrace) + FRAME
  const opening = agentHeight + HEADROOM
  const width = right - left
  const [image, ctx] = createCanvas(width, height)

  for (let y = 0; y < height; y++) {
    fillRect(ctx, mixColor(rock, DARK, 0.1 + (y / height) * 0.35), 0, y, width, 1)
  }

  fillRect(ctx, lit, 0, 0, width, 1)
  fillRect(ctx, lit, 0, 0, 1, height)

  for (let x = depth + 8; x < width; x += 15) {
    fillRect(ctx, mixColor(rock, lit, 0.35), x, 3 + ((x * 7) % Math.max(1, height - 5)), 5, 1)
  }

  fillRect(ctx, frame, 0, height - opening - FRAME, depth + FRAME, opening + FRAME)
  fillRect(ctx, DARK, FRAME, height - opening, depth - FRAME, opening)

  const frameColumns = [FRAME, depth - 1]

  for (const x of frameColumns) {
    fillRect(ctx, frame, x, height - opening, 1, 1)
  }

  return { left, top: terrace.floor - height, depth, image }
}

export function drawPortalBack(ctx: Ctx, { image, left, top }: PortalArt): void {
  ctx.drawImage(image, left, top)
}

export function drawPortalFront(
  ctx: Ctx,
  { image, left, top, depth }: PortalArt,
  terrace: Terrace,
): void {
  const width = image.width - depth

  ctx.drawImage(image, depth, 0, width, image.height, left + depth, top, width, image.height)

  const lampX = left + Math.round((depth + FRAME) / 2)

  fillRect(ctx, LAMP, lampX - 1, top + 1, 2, 1)
  addGlow(ctx, 'rgba(150,190,255,.4)', lampX, top + 2, scaled(16, terrace), 0.7)
}

export function drawBooth(
  ctx: Ctx,
  terrace: Terrace,
  x: number,
  width: number,
  height: number,
  metal: string,
): void {
  const left = Math.round(x - width / 2)
  const top = terrace.floor - height

  fillRect(ctx, mixColor(metal, DARK, 0.6), left, top, width, height)
  fillRect(ctx, metal, left - 1, top - 1, width + 2, 1)
  fillRect(ctx, mixColor(metal, DARK, 0.3), left, top, 1, height)
  fillRect(ctx, DARK, left + width - 2, top + 2, 2, height - 2)
  fillRect(ctx, '#7affb0', left + 2, top + 2, 1, 1)
}
