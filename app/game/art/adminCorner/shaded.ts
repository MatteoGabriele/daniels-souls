import { createCanvas } from '#engine/pixel'
import { VIEW_HEIGHT } from '../../constants'
import { WIDTH } from './layout'

type Ctx = CanvasRenderingContext2D

const SHADE = 'rgba(12,14,28,.2)'

let layer: [HTMLCanvasElement, Ctx] | null = null

export function drawShaded(ctx: Ctx, draw: (layer: Ctx) => void): void {
  layer ??= createCanvas(WIDTH, VIEW_HEIGHT)

  const [canvas, inner] = layer

  inner.globalCompositeOperation = 'source-over'
  inner.clearRect(0, 0, canvas.width, canvas.height)
  draw(inner)
  inner.globalCompositeOperation = 'source-atop'
  inner.fillStyle = SHADE
  inner.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(canvas, 0, 0)
}
