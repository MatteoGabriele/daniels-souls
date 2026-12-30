import { createCanvas } from '#engine/pixel'
import { drawPineapple, type PineapplePose } from './pineapple'
import { lightAt } from './partyLight'

const SIZE = 48
let scratch: [HTMLCanvasElement, CanvasRenderingContext2D] | null = null

export function drawHiddenGuest(ctx: CanvasRenderingContext2D, pose: PineapplePose): void {
  scratch ??= createCanvas(SIZE, SIZE)

  const [canvas, own] = scratch
  const left = Math.round(pose.x) - SIZE / 2
  const top = pose.y - SIZE + 6

  own.clearRect(0, 0, SIZE, SIZE)
  own.save()
  own.translate(-left, -top)
  drawPineapple(own, pose)
  own.restore()

  const light = lightAt(pose.x, pose.y - 12)
  const shade = 1 - (light + (0.97 - light) * Math.min(1, pose.turn * 1.4))

  own.globalCompositeOperation = 'source-atop'
  own.fillStyle = `rgba(10,6,2,${shade.toFixed(2)})`
  own.fillRect(0, 0, SIZE, SIZE)
  own.globalCompositeOperation = 'source-over'
  ctx.drawImage(canvas, left, top)
}
