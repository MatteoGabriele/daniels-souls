import { drawSprite, fillEllipse, type Palette, type SpriteRows } from '#engine/pixel'
import type { Shot } from '../entities'

type Ctx = CanvasRenderingContext2D

const COLORS: Palette = { k: '#1a1420', d: '#7a6478', m: '#a08a98', l: '#cbb8bc', h: '#fff0dc' }

const FLAT: SpriteRows = [
  '..kkkkkkkk...',
  '.khhhhllhhkk.',
  'khlllllmlllhk',
  'khllmmllllmmk',
  'klmmllmmlmmdk',
  'kmmmmmdmmmddk',
  '.kkdmmddkddk.',
  '...kkkk..kk..',
]

const TILTED: SpriteRows = [
  '....kkkkk.',
  '..kkhhhllk',
  '.khhlllmmk',
  '.khllmllmk',
  'khllmmlmdk',
  'khlmmmmmdk',
  'klmmdmmdk.',
  '.kmmddmdk.',
  '..kkkddk..',
  '.....kk...',
]

const SPIN_RATE = 10

export function drawHeldSlab(ctx: Ctx, x: number, y: number): void {
  drawSprite(ctx, FLAT, COLORS, x - 6, y - 5)
}

export function drawFlyingSlab(ctx: Ctx, { x, y, time, landing }: Shot): void {
  if (landing) {
    fillEllipse(ctx, landing.x, landing.y, 4 + Math.min(5, time * 9), 1, 'rgba(0,0,0,.6)')
  }

  const turn = Math.floor(time * SPIN_RATE) % 4
  const rows = turn % 2 ? TILTED : FLAT

  drawSprite(ctx, rows, COLORS, x - (rows[0]?.length ?? 0) / 2, y - rows.length / 2, turn > 1)
}
