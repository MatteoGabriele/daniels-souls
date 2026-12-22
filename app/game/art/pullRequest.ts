import type { Shot } from '../entities'
import { drawSprite, type Palette, type SpriteRows } from '../pixel'

type Ctx = CanvasRenderingContext2D

const COLORS: Palette = { k: '#140c10', w: '#e6edf5', s: '#9aa4b4', g: '#3ad070', r: '#ff5a5a', p: '#a070ff' }

const FULL: SpriteRows = [
  'kkkkkkk',
  'kpwwwwk',
  'kwgggwk',
  'kwrrwwk',
  'kwgggwk',
  'kwggwwk',
  'kkkkkkk',
]
const TURNED: SpriteRows = ['kkk', 'kpk', 'kgk', 'krk', 'kgk', 'kgk', 'kkk']
const EDGE: SpriteRows = ['k', 's', 's', 's', 's', 's', 'k']
const SPIN = [FULL, TURNED, EDGE, TURNED]
const SPIN_RATE = 14

export function drawPullRequest(ctx: Ctx, x: number, y: number, frame = 0): void {
  const rows = SPIN[frame % SPIN.length] ?? FULL
  const width = rows[0]?.length ?? 0
  drawSprite(ctx, rows, COLORS, x - Math.floor(width / 2), y - 3)
}

export function drawShot(ctx: Ctx, shot: Shot): void {
  drawPullRequest(ctx, shot.x, shot.y - 3, Math.floor(shot.time * SPIN_RATE))
}
