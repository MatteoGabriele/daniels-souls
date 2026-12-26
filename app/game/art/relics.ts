import { addGlow, context2d, drawSprite, fillRect, type Palette, type SpriteRows } from '../pixel'
import { visibleRelics } from '../relics'
import type { RelicId } from '../state'
import type { World } from '../world'
import { createCanvas } from './backdrop'

type Ctx = CanvasRenderingContext2D

const COLORS: Palette = { y: '#ffd84a', Y: '#e0a020', o: '#ff8a2a', k: '#1a1418', d: '#7a7468', n: '#00dc82', c: '#5a3018', w: '#f2ead8', g: '#b8b0a0', r: '#e0303a', R: '#8a1420', D: '#4a1018', W: '#fff6ec' }

const SPRITES: Record<RelicId, SpriteRows> = {
  duck: ['...yyy...', '..yykyo..', '..yyyyoo.', 'y..yyy...', 'yyyyyyyy.', 'yyyYYyyy.', '.yyyyyy..'],
  glove: ['..rrrrrr.', '.rrwwrrrr', '.rrwrrrrr', 'rrRrrrrrr', 'rrrRrrrrr', 'rrrrRrrr.', '.rrrrrrr.', '.RRRRRRR.', '.wwwwwww.', '.wwwwwww.'],
  mug: ['ccccccc..', 'wwwwwwwww', 'wwnwnww.w', 'wwnnnwwww', 'wwwnwww..', 'gwwwwwg..'],
  shoes: ['.DDDD......', '.WWWWW.....', 'RrrrrrW....', 'RrrrrWrr...', 'RrrrrrWrrr.', 'RRrrrrrrrrr', 'wwwwwwwwwww', 'ggggggggggg'],
  backupDuck: ['...yyy...', '..yykyo..', '..yyyyoo.', 'y..yyy...', 'rrwwrrwwr', 'rrwwrrwwr', '.yyyyyy..'],
}

export function bakeRelic(id: RelicId): HTMLCanvasElement {
  const rows = SPRITES[id]
  const [canvas, ctx] = createCanvas(rows[0]?.length ?? 1, rows.length)
  drawSprite(ctx, rows, COLORS, 0, 0)
  return canvas
}

export function drawRelicIcon(canvas: HTMLCanvasElement, id: RelicId): void {
  const rows = SPRITES[id]
  canvas.width = rows[0]?.length ?? 1
  canvas.height = rows.length
  drawSprite(context2d(canvas), rows, COLORS, 0, 0)
}

export function drawRelics(ctx: Ctx, world: World): void {
  for (const relic of visibleRelics(world)) {
    const rows = SPRITES[relic.id]
    const y = relic.y - 5 - rows.length + Math.round(Math.sin(world.clock * 2.4) * 1.5)
    addGlow(ctx, 'rgba(255,210,100,.5)', relic.x, y + 3, 16, 0.7 + Math.sin(world.clock * 3) * 0.15)
    drawSprite(ctx, rows, COLORS, relic.x - (rows[0]?.length ?? 0) / 2, y)
    for (let i = 0; i < 3; i++) {
      const rise = (world.clock * 0.6 + i / 3) % 1
      ctx.globalAlpha = 1 - rise
      fillRect(ctx, '#ffe9a8', relic.x + Math.sin(i * 2.4 + world.clock) * 8, relic.y - 2 - rise * 18, 1, 1)
    }
    ctx.globalAlpha = 1
  }
}
