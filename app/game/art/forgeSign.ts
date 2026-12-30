import { addGlow, drawText, fillRect } from '#engine/pixel'
import { FORGE_BOARD } from './campus/layout'

type Ctx = CanvasRenderingContext2D

const SIGN = { x: FORGE_BOARD.x + 24, y: FORGE_BOARD.y + 3, width: 70 }
const MOLTEN = '#ffb868'
const COOLED = '#4a2418'
const EMBERS = ['#ff9f40', '#ffd890', '#ff6a2a']
const EMBER_COUNT = 7

export function drawForgeSign(ctx: Ctx, clock: number): void {
  const flicker = Math.floor(clock * 7) % 17 === 0

  drawText(ctx, 'THE FOR', SIGN.x, SIGN.y, MOLTEN, 2)

  const letterColor = flicker ? MOLTEN : COOLED

  drawText(ctx, 'G', SIGN.x + 7 * 8, SIGN.y, letterColor, 2)
  drawText(ctx, 'E', SIGN.x + 8 * 8, SIGN.y, MOLTEN, 2)
  addGlow(ctx, 'rgba(255,120,40,.4)', SIGN.x + 36, SIGN.y + 5, 50, 0.45)

  for (let i = 0; i < EMBER_COUNT; i++) {
    const rise = (clock * 0.35 + i / EMBER_COUNT) % 1
    const x = SIGN.x + ((i * 23) % SIGN.width) + Math.sin(clock * 2 + i) * 3

    ctx.globalAlpha = 1 - rise
    fillRect(ctx, EMBERS[i % EMBERS.length] ?? MOLTEN, x, SIGN.y - 2 - rise * 26, 1, 1)
  }

  ctx.globalAlpha = 1
}
