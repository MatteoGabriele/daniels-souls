import { drawSprite, type Palette, type SpriteRows } from '../../pixel'

type Ctx = CanvasRenderingContext2D

type CrabColor = 'orange' | 'red' | 'teal' | 'cream' | 'plum'

const EYES = { k: '#140a08', w: '#fff4e8' }
const COLORS: Record<CrabColor, Palette> = {
  orange: { ...EYES, r: '#e2682c', R: '#a83e18', l: '#ffa060' },
  red: { ...EYES, r: '#c8323a', R: '#8a1a24', l: '#f07070' },
  teal: { ...EYES, r: '#3a9a94', R: '#20605e', l: '#7ad8ce' },
  cream: { ...EYES, r: '#d8c09a', R: '#9a8058', l: '#f4e6cc' },
  plum: { ...EYES, r: '#8a5aa0', R: '#583468', l: '#bc90d0' },
}

const SMALL: SpriteRows = [
  'r.r.....r.r',
  'rrr.w.w.rrr',
  '.r..k.k..r.',
  '.rrllrrrrr.',
  '..rrrrrrr..',
  '.RrRrrrRrR.',
  '.R.R...R.R.',
]

export function drawCrab(ctx: Ctx, x: number, floor: number, color: CrabColor = 'orange'): void {
  drawSprite(ctx, SMALL, COLORS[color], x, floor - SMALL.length)
}
