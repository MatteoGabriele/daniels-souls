import { drawSprite, fillRect, type Palette, recolor, type SpriteRows } from '#engine/pixel'
import type { DuctLife } from '../ductLife'

type Ctx = CanvasRenderingContext2D

const COLORS: Palette = { f: '#a8968a', d: '#6e5e56', p: '#c88a8a', e: '#ffb060' }
const OUTLINE = recolor(COLORS, '#0c0a10')
const SITTING: SpriteRows = ['.....pf...', '...ffffef.', '..ffffffp.', 'pp.dd.dd..']

const RUNNING: SpriteRows[] = [
  ['......pf..', 'p.fffffef.', '.pffffffp.', '..d.d..d..'],
  ['......pf..', 'p.fffffef.', '.pffffffp.', '...dd.d...'],
]

const RUN_RATE = 16

interface RatPose {
  x: number
  floor: number
  facing: number
  running: boolean
  clock: number
}

export function drawRat(
  ctx: Ctx,
  rat: DuctLife['rat'],
  floor: number,
  exit: number,
  clock: number,
): void {
  if (rat.x >= exit) {
    return
  }

  drawRatBody(ctx, { x: rat.x, floor, facing: rat.fleeing ? 1 : -1, running: rat.fleeing, clock })
}

const rowsOf = ({ running, clock }: RatPose) => {
  if (running) {
    return RUNNING[Math.floor(clock * RUN_RATE) % RUNNING.length] ?? SITTING
  }

  return SITTING
}

export function drawOutlinedRat(ctx: Ctx, pose: RatPose): void {
  const rows = rowsOf(pose)

  for (const [dx, dy] of [
    [-1, 0],
    [1, 0],
    [0, -1],
  ] as const) {
    drawSprite(
      ctx,
      rows,
      OUTLINE,
      Math.round(pose.x) - 5 + dx,
      pose.floor - rows.length + dy,
      pose.facing < 0,
    )
  }

  drawRatBody(ctx, pose)
}

function drawRatBody(ctx: Ctx, pose: RatPose): void {
  const { x, floor, facing, running, clock } = pose
  const rows = rowsOf(pose)
  const left = Math.round(x) - 5

  drawSprite(ctx, rows, COLORS, left, floor - rows.length, facing < 0)

  if (!running && (clock + x) % 1.6 < 0.2) {
    const noseX = facing < 0 ? left : left + 9

    fillRect(ctx, COLORS.p ?? '#c88a8a', noseX, floor - 3, 1, 1)
  }
}
