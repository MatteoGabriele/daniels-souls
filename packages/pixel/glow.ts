import { context2d, createCanvas } from './canvas.ts'

const glowImages = new Map<string, HTMLCanvasElement>()

function glowImage(color: string, radius: number): HTMLCanvasElement {
  const key = `${color}|${radius}`
  const cached = glowImages.get(key)

  if (cached) {
    return cached
  }

  const canvas = createCanvas(radius * 2, radius * 2)
  const ctx = context2d(canvas)
  const gradient = ctx.createRadialGradient(radius, radius, 0, radius, radius, radius)

  gradient.addColorStop(0, color)
  gradient.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, radius * 2, radius * 2)
  glowImages.set(key, canvas)

  return canvas
}

/** Adds a round light. It rounds the radius to an even number, so that it keeps few images in memory. */
export function addGlow(
  ctx: CanvasRenderingContext2D,
  color: string,
  x: number,
  y: number,
  radius: number,
  alpha = 1,
): void {
  const size = Math.max(1, Math.round(radius / 2) * 2)

  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = alpha
  ctx.drawImage(glowImage(color, size), Math.round(x - size), Math.round(y - size))
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
}
