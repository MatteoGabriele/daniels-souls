import { drawSprite, drawText, fillRect, type Viewport } from '#engine/pixel'
import { isRoomLit, lampsOf } from './lamps.ts'
import type { World } from './world.ts'

const HEART = ['hh.hh', 'hhhhh', '.hhh.', '..h..']
const INK = '#ffe8c0'
const LETTER_WIDTH = 4

function drawTalk(
  ctx: CanvasRenderingContext2D,
  { talk }: World,
  { width, height }: Viewport,
): void {
  const text = talk?.lines[talk.page]?.text

  if (!talk || !text) {
    return
  }

  const left = Math.round((width - text.length * LETTER_WIDTH) / 2)

  fillRect(ctx, 'rgba(8,7,12,.85)', left - 8, height - 32, text.length * LETTER_WIDTH + 16, 17)
  drawText(ctx, text.slice(0, talk.shown), left, height - 26, INK)
}

export function drawHud(
  ctx: CanvasRenderingContext2D,
  world: World,
  viewport: Viewport,
  bestTime: number | null,
): void {
  for (let i = 0; i < world.player.hearts; i++) {
    drawSprite(ctx, HEART, { h: '#d83a4a' }, 8 + i * 8, 7)
  }

  const lit = lampsOf(world).filter(({ isLit }) => isLit).length

  drawText(ctx, `LAMPS ${lit}/3`, 40, 7, INK)

  if (bestTime !== null) {
    drawText(ctx, `BEST ${Math.ceil(bestTime)} S`, viewport.width - 48, 7, INK)
  }

  if (isRoomLit(world)) {
    drawText(ctx, 'ALL LIT!', Math.round(viewport.width / 2) - 32, 60, INK, 2)
  }

  drawTalk(ctx, world, viewport)
}
