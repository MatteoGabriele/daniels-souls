import { fillRect } from '#engine/pixel'
import { jamesSpot } from '../level'

const QUILT = { x: jamesSpot.x + 33, width: 20, folds: 3, thick: 4 }
const PATCH = 5
const PATCHES = ['#a8483c', '#d8c49a', '#3f6a80', '#c8963c', '#6a8a5a']

export function drawQuilt(
  ctx: CanvasRenderingContext2D,
  left: number,
  surface: number[],
  base: number,
): void {
  const { x, width, folds, thick } = QUILT
  const from = x - left
  const bottom = base - Math.round(Math.max(...surface.slice(from + 3, from + width - 3)))

  for (let fold = 0; fold < folds; fold++) {
    const top = bottom - (fold + 1) * thick
    const start = from + (fold % 2)

    fillRect(ctx, 'rgba(16,9,14,.7)', start - 1, top + 1, width + 2, thick)

    for (let column = 0; column < width; column++) {
      const color = PATCHES[(Math.floor(column / PATCH) + fold * 2) % PATCHES.length] ?? '#a8483c'

      fillRect(ctx, color, start + column, top, 1, thick)

      if (column % PATCH === 0) {
        fillRect(ctx, 'rgba(20,10,16,.3)', start + column, top, 1, thick)
      }
    }

    fillRect(ctx, 'rgba(255,240,210,.3)', start, top, width, 1)
    fillRect(ctx, 'rgba(20,10,16,.45)', start, top + thick - 1, width, 1)
  }
}
