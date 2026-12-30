import { drawSprite, type SpriteRows } from '#engine/pixel'

const STICKER: SpriteRows = ['..b..', '.bbb.', 'bbbbb']
const COLORS = { b: '#7ab8ff' }

export const drawSticker = (ctx: CanvasRenderingContext2D, x: number, y: number) =>
  drawSprite(ctx, STICKER, COLORS, x, y)
