import { toLocal } from '#engine/physics'
import { fillRect, type SpriteRows } from '#engine/pixel'
import { PICTURE, type Fall } from '../../bookcaseFall'

const COLOSSEUM: SpriteRows = [
  '.........',
  '.........',
  '.........',
  '......vv.',
  '.........',
  'www......',
  'wcwcw....',
  'wwwwww...',
  'wdwdwdw..',
  'wwwwwwwww',
  'wdwdwdwdw',
  'cwcwcwcwc',
  'wdwdwdwdw',
  'wdwdwdwdw',
  'ggggggggg',
]

const COLORS: Record<string, string> = {
  w: '#f0d2a0',
  c: '#c89a68',
  d: '#4a2c24',
  g: '#5a7a40',
  v: '#e8f0f4',
}

function colorAt(u: number, v: number): string {
  if (v === 0) {
    return '#b08a5c'
  }

  if (u === 0 || u === PICTURE.width - 1 || v === PICTURE.height - 1) {
    return '#5a4028'
  }

  const skyColor = v < 9 ? '#2c62a0' : '#4a86c0'

  return COLORS[COLOSSEUM[v - 1]?.[u - 1] ?? '.'] ?? skyColor
}

export function drawPicture(ctx: CanvasRenderingContext2D, picture: Fall['picture']): void {
  const { width, height } = PICTURE
  const reach = Math.ceil(Math.hypot(width, height) / 2)

  const top = Math.floor(picture.y) - reach
  const left = Math.floor(picture.x) - reach

  for (let y = top; y <= picture.y + reach; y++) {
    for (let x = left; x <= picture.x + reach; x++) {
      const local = toLocal(picture, { x: x + 0.5, y: y + 0.5 })
      const u = Math.floor(local.x + width / 2)
      const v = Math.floor(local.y + height / 2)

      if (u >= 0 && v >= 0 && u < width && v < height) {
        fillRect(ctx, colorAt(u, v), x, y, 1, 1)
      }
    }
  }
}
