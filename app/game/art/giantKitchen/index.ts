import { createCanvas } from '#engine/pixel'
import { drawCupboard } from './cupboard'
import { CEILING, FLOOR, HOME } from './layout'
import { drawPotatoSack } from './sack'
import { drawFloorThings, drawStoredThings } from './stored'
import { drawStove } from './stove'
import { drawHomeWall } from './wall'
import { drawWorktopThings } from './worktop'

type Ctx = CanvasRenderingContext2D

const FRONT = { left: HOME.left, top: FLOOR - 20, width: HOME.right - HOME.left, height: 21 }

let front: HTMLCanvasElement | undefined

export function drawGiantKitchen(ctx: Ctx): void {
  ctx.save()
  ctx.beginPath()
  ctx.rect(HOME.left, CEILING, HOME.right - HOME.left, FLOOR - CEILING)
  ctx.clip()
  drawHomeWall(ctx)
  drawCupboard(ctx)
  drawStoredThings(ctx)
  drawStove(ctx)
  drawPotatoSack(ctx)
  drawWorktopThings(ctx)
  ctx.restore()
}

export function drawKitchenFront(ctx: Ctx): void {
  front ??= bakeFront()
  ctx.drawImage(front, FRONT.left, FRONT.top)
}

function bakeFront(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(FRONT.width, FRONT.height)

  ctx.save()
  ctx.translate(-FRONT.left, -FRONT.top)
  drawFloorThings(ctx)
  ctx.restore()
  ctx.globalCompositeOperation = 'source-atop'
  ctx.fillStyle = 'rgba(30,12,18,.3)'
  ctx.fillRect(0, 0, FRONT.width, FRONT.height)

  return canvas
}
