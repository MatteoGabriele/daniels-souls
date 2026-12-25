import type { Crow } from '../crows'
import { drawSprite, noise, type SpriteRows } from '../pixel'

type Ctx = CanvasRenderingContext2D

const COLORS = { k: '#24263a', b: '#50547a', y: '#c89a40', e: '#e8e0d0' }
const PERCHED: SpriteRows = ['...kk..', '..kkeyy', '.kbkk..', 'kbbkk..', 'kk.y...']
const PECKING: SpriteRows = ['.......', '..kkk..', '.kbkke.', 'kbbkkyy', 'kk.y...']
const WINGS_UP: SpriteRows = ['.k..k...', '.kk.kk..', '..kbkk..', 'kkkbkkey', '...kk...']
const WINGS_DOWN: SpriteRows = ['........', '...kkk..', 'kkkbkkey', '..kbkk..', '.kk.k...']

function pose(crow: Crow, clock: number): SpriteRows {
  if (crow.flight !== null) return Math.floor(crow.flight * 11) % 2 ? WINGS_UP : WINGS_DOWN
  return noise(Math.floor(clock * 1.6) + crow.x) > 0.72 ? PECKING : PERCHED
}

export function drawCrows(ctx: Ctx, crows: Crow[], clock: number): void {
  for (const crow of crows) {
    const rows = pose(crow, clock)
    drawSprite(ctx, rows, COLORS, crow.x - 3, crow.y - rows.length, crow.facing < 0)
  }
}
