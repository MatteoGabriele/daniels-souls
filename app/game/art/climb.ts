import { drawSprite, fillRect, type Palette, type SpriteRows } from '#engine/pixel'
import type { Climb } from '../climb'
import type { Player } from '../entities'
import { TILE, WORLD_HEIGHT } from '../constants'

type Ctx = CanvasRenderingContext2D

const RUNG = 6
const WIDTH = 12
const HEIGHT = 20
const ARM_COLS = [1, WIDTH - 2]

const BACK_TOP: SpriteRows = [
  '...H.HH.H...',
  '..HHYHHYHH..',
  '.HHYHHHHYHH.',
  '.HHHHYHHHHH.',
  '.hHHHHHHHHh.',
  '.hHhHHHHhHh.',
  '.hhHHHHHHhh.',
  '..hhhhhhhh..',
  '....dsss....',
  '..kkkkkkkk..',
  '..rKKKKKKr..',
  '..kkkkkkkk..',
  '..rKKKKKKr..',
  '..kkkkkkkk..',
  '..rKKKKKKr..',
]

const BACK_LEGS: SpriteRows = [
  '...JjjjjJ...',
  '...Jj..jJ...',
  '...Oo..jJ...',
  '.......jJ...',
  '.......oO...',
]

export function drawClimbingDaniel(
  ctx: Ctx,
  player: Player,
  { ladder }: Climb,
  palette: Palette,
): void {
  const { top: hole, bottom, ceiling } = ladder
  const below = Math.abs(player.x - bottom.x) < TILE
  const roof = below ? ceiling : 0
  const left = Math.round(player.x - WIDTH / 2)
  const top = Math.round(player.y - HEIGHT)
  const step = Math.floor(player.y / RUNG) % 2 === 0

  ctx.save()
  ctx.beginPath()
  ctx.rect(player.x - TILE, roof, 2 * TILE, hole.y - roof)

  if (!below) {
    ctx.rect(hole.x - TILE / 2, hole.y, TILE, WORLD_HEIGHT - hole.y)
  }

  ctx.clip()
  drawSprite(ctx, BACK_TOP, palette, left, top)
  drawSprite(ctx, BACK_LEGS, palette, left, top + BACK_TOP.length, !step)
  ARM_COLS.forEach((col, i) => drawArm(ctx, palette, left + col, top, (i === 1) === step))
  ctx.restore()
}

function drawArm(ctx: Ctx, palette: Palette, x: number, top: number, raised: boolean): void {
  const sleeve = palette.k ?? '#000'
  const stripe = palette.K ?? sleeve
  const skin = palette.s ?? '#fff'
  const dot = (row: number, color: string) => fillRect(ctx, color, x, top + row, 1, 1)

  dot(9, stripe)

  if (raised) {
    dot(8, sleeve)

    for (let row = 4; row <= 7; row++) {
      dot(row, skin)
    }

    return
  }

  dot(10, sleeve)

  for (let row = 11; row <= 13; row++) {
    dot(row, skin)
  }
}
