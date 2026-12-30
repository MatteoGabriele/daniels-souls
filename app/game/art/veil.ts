import { fillRect } from '#engine/pixel'
import { cordSpot } from '../level'
import { looseContact } from '../looseContact'
import { FALL_TIME } from '../veil'
import { bakeCloth, bakeShine } from './veilCloth'
import { drawPile } from './veilPile'
import { VEIL } from './veilShape'

type Ctx = CanvasRenderingContext2D

let cloth: HTMLCanvasElement | null = null
let shine: HTMLCanvasElement | null = null

export function drawVeil(ctx: Ctx, dropTime: number, clock: number): void {
  cloth ??= bakeCloth()
  shine ??= bakeShine(cloth)

  const power = 0.84 + Math.sin(clock * 47) * 0.03 + looseContact(clock) * 0.1

  fillRect(ctx, '#6a5a48', VEIL.left - 2, VEIL.top - 2, VEIL.width + 4, 1)

  const ropes = [VEIL.left + 4, VEIL.left + VEIL.width - 4]

  for (const x of ropes) {
    fillRect(ctx, '#3a3640', x, 34, 1, VEIL.top - 36)
  }

  for (let col = 4; col < VEIL.width; col += VEIL.hooks) {
    fillRect(ctx, '#b8a888', VEIL.left + col, VEIL.top - 2, 1, 2)
  }

  for (let col = 0; col < VEIL.width; col++) {
    const height = hangingHeight(col, dropTime)

    if (height <= 0) {
      continue
    }

    ctx.drawImage(cloth, col, 0, 1, height, VEIL.left + col, VEIL.floor - height, 1, height)
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = power

    ctx.drawImage(
      shine,
      col,
      VEIL.height - height,
      1,
      height,
      VEIL.left + col,
      VEIL.floor - height,
      1,
      height,
    )

    ctx.restore()
  }

  if (dropTime > 0) {
    drawPile(ctx, dropTime)
  }
}

export function drawCord(ctx: Ctx, pulled: number): void {
  const end = cordSpot.y + pulled

  fillRect(ctx, '#8a7a60', cordSpot.x - 1, VEIL.top - 3, 3, 3)
  fillRect(ctx, '#85775a', cordSpot.x, VEIL.top, 1, end - VEIL.top)
  fillRect(ctx, '#a85640', cordSpot.x - 1, end, 3, 1)
  fillRect(ctx, '#a85640', cordSpot.x - 1, end + 1, 1, 2)
  fillRect(ctx, '#a85640', cordSpot.x + 1, end + 1, 1, 2)
}

function hangingHeight(col: number, dropTime: number): number {
  const along = col / VEIL.width
  const time = Math.max(0, dropTime - (1 - along) * 0.09)
  const fallen = VEIL.height * Math.min(1, (time / FALL_TIME) ** 1.9)
  const air = Math.sin(Math.min(1, time / FALL_TIME) * Math.PI)
  const wave = Math.sin(along * Math.PI) * 9
  const ripple = Math.sin(along * Math.PI * 5 + 0.6) * 2.5
  const billow = air * (wave + ripple)

  const lift = time > 0 ? billow : 0

  return Math.max(0, Math.round(VEIL.height - fallen + lift))
}
