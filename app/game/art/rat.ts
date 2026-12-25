import type { DuctLife } from '../ductLife'
import { drawSprite, fillRect, type Palette, type SpriteRows } from '../pixel'

type Ctx = CanvasRenderingContext2D

const COLORS: Palette = { f: '#a8968a', d: '#6e5e56', p: '#c88a8a', e: '#ffb060' }
const SITTING: SpriteRows = ['.....pf...', '...ffffef.', '..ffffffp.', 'pp.dd.dd..']
const RUNNING: SpriteRows[] = [
  ['......pf..', 'p.fffffef.', '.pffffffp.', '..d.d..d..'],
  ['......pf..', 'p.fffffef.', '.pffffffp.', '...dd.d...'],
]
const RUN_RATE = 16

export function drawRat(ctx: Ctx, rat: DuctLife['rat'], floor: number, exit: number, clock: number): void {
  if (rat.x >= exit) return
  const rows = rat.fleeing ? RUNNING[Math.floor(clock * RUN_RATE) % RUNNING.length] ?? SITTING : SITTING
  const left = Math.round(rat.x) - 5
  drawSprite(ctx, rows, COLORS, left, floor - rows.length, !rat.fleeing)
  if (!rat.fleeing && clock % 1.6 < 0.2) fillRect(ctx, COLORS.p ?? '#c88a8a', left, floor - 3, 1, 1)
}
