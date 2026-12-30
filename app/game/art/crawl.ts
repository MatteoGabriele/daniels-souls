import { drawSprite, fillEllipse, type SpriteRows } from '#engine/pixel'
import { crawlStep } from '../crawl'
import type { Player } from '../entities'
import { DANIEL_HEAD, LOOK_COLORS, type Look } from '../sprites'

const WIDTH = 18
const HEIGHT = 15
const HEAD = { left: 7, width: 12 }
const TORSO_TOP = 6
const LIMBS_TOP = 12

const TORSO: SpriteRows = [
  '...jkKkKkK........',
  '..jjkKkKkKk.......',
  '..jjkKkKkKk.......',
  '..jJkKkKkKk.......',
  '..jjkKkKkKk.......',
  '..jjjKkKkK........',
]

const LIMBS = {
  under: ['..jjj....s........', '..jj.....sb.......', 'oojj.....ss.......'],
  handBack: ['..jjjj..s.b.......', '.jj.jj..s..b......', 'oj.ojj..ss.bb.....'],
  handForward: ['..jjjj..b.s.......', '.jj.jj..b..s......', 'oj.ojj..b..ss.....'],
} satisfies Record<string, SpriteRows>

const STEPS: (keyof typeof LIMBS)[] = ['handForward', 'under', 'handBack', 'under']

export function drawCrawlingDaniel(
  ctx: CanvasRenderingContext2D,
  player: Player,
  look: Look,
): void {
  const moving = Math.abs(player.vx) > 1
  const limbs = moving ? (STEPS[crawlStep(player)] ?? 'under') : 'under'
  const sink = limbs === 'under' ? 0 : 1
  const palette = LOOK_COLORS[look]
  const flip = player.facing < 0
  const left = player.x - WIDTH / 2
  const top = player.y - HEIGHT
  let headLeft: number

  if (flip) {
    headLeft = left + WIDTH - HEAD.left - HEAD.width
  } else {
    headLeft = left + HEAD.left
  }

  fillEllipse(ctx, player.x, player.y, 7, 1, 'rgba(0,0,0,.35)')
  drawSprite(ctx, TORSO, palette, left, top + TORSO_TOP + sink, flip)
  drawSprite(ctx, LIMBS[limbs], palette, left, top + LIMBS_TOP, flip)
  drawSprite(ctx, DANIEL_HEAD, palette, headLeft, top + sink, flip)
}
