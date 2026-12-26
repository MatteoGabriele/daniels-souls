export interface Blob {
  x: number
  y: number
  rx: number
  ry: number
}

export interface Shape {
  solid: Blob[]
  holes?: Blob[]
  ramp: readonly string[]
  outline: string
}

const LIGHT = { x: -0.42, y: -0.9 }
const STEP = 0.75

const depthIn = ({ x, y, rx, ry }: Blob, px: number, py: number) => 1 - ((px - x) / rx) ** 2 - ((py - y) / ry) ** 2

function heightAt({ solid, holes = [] }: Shape, x: number, y: number): number {
  if (holes.some((hole) => depthIn(hole, x, y) > 0)) return 0
  const height = Math.max(0, ...solid.map((blob) => depthIn(blob, x, y)))
  return Math.sqrt(height)
}

export function bakeShape(shape: Shape, size: number, angle = 0, flat?: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = size * 2
  canvas.height = size * 2
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const height = (px: number, py: number) => heightAt(shape, px * cos + py * sin, py * cos - px * sin)
  for (let py = -size; py < size; py++) {
    for (let px = -size; px < size; px++) {
      const here = height(px, py)
      if (here <= 0) {
        const touches = height(px - 1, py) > 0 || height(px + 1, py) > 0 || height(px, py - 1) > 0 || height(px, py + 1) > 0
        if (!touches) continue
        ctx.fillStyle = flat ?? shape.outline
      } else {
        const slope = (height(px - STEP, py) - height(px + STEP, py)) * LIGHT.x + (height(px, py - STEP) - height(px, py + STEP)) * LIGHT.y
        const tone = Math.max(0, Math.min(0.999, 0.42 + here * 0.16 + slope * 1.3))
        ctx.fillStyle = flat ?? shape.ramp[Math.floor(tone * shape.ramp.length)] ?? shape.outline
      }
      ctx.fillRect(px + size, py + size, 1, 1)
    }
  }
  return canvas
}
