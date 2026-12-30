import { drawSprite, type Palette, type SpriteRows } from '#engine/pixel'
import type { Shot } from '../entities'
import { isPaper } from '../bundlePaper'
import { isSlab } from '../slab'
import { drawPaper } from './bundle'
import { drawFlyingSlab } from './slab'

type Ctx = CanvasRenderingContext2D

export const PULL_REQUEST_COLORS: Palette = {
  k: '#140c10',
  w: '#e6edf5',
  s: '#9aa4b4',
  g: '#3ad070',
  r: '#ff5a5a',
  p: '#a070ff',
}

export const PULL_REQUEST: SpriteRows = [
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
const SPIN = [PULL_REQUEST, TURNED, EDGE, TURNED]
const SPIN_RATE = 14

export function drawPullRequest(ctx: Ctx, x: number, y: number, frame = 0): void {
  const rows = SPIN[frame % SPIN.length] ?? PULL_REQUEST
  const width = rows[0]?.length ?? 0

  drawSprite(ctx, rows, PULL_REQUEST_COLORS, x - Math.floor(width / 2), y - 3)
}

export function drawShot(ctx: Ctx, shot: Shot): void {
  if (isSlab(shot)) {
    drawFlyingSlab(ctx, shot)
  } else if (isPaper(shot)) {
    drawPaper(ctx, shot)
  } else {
    drawPullRequest(ctx, shot.x, shot.y - 3, Math.floor(shot.time * SPIN_RATE))
  }
}
