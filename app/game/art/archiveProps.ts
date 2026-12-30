import { fillEllipse, fillRect } from '#engine/pixel'
import type { Point } from '../level'
import { NPM, type Label } from './carton/label'
import { drawParcel } from './parcels'

type Ctx = CanvasRenderingContext2D

type TowerBox = [
  x: number,
  rise: number,
  width: number,
  height: number,
  seed: number,
  label: 'none' | 'slip' | Label,
]

const TOWER_WIDTH = 50

const TOWER: TowerBox[] = [
  [1, 0, 15, 8, 0.52, 'none'],
  [38, 0, 6, 8, 0.21, 'none'],
  [0, 8, 50, 11, 0.33, 'slip'],
  [2, 19, 22, 13, 0.47, NPM],
  [25, 19, 13, 13, 0.12, 'none'],
  [39, 19, 9, 8, 0.64, 'slip'],
  [40, 27, 6, 5, 0.38, 'none'],
  [5, 32, 34, 8, 0.71, 'none'],
  [6, 40, 9, 14, 0.26, 'none'],
  [16, 40, 20, 8, 0.58, 'slip'],
  [17, 48, 13, 6, 0.83, 'none'],
  [4, 54, 28, 9, 0.44, 'slip'],
  [6, 63, 7, 8, 0.17, 'none'],
  [16, 63, 13, 11, 0.66, 'slip'],
  [18, 74, 8, 6, 0.29, 'none'],
]

export function drawBalancedTower(ctx: Ctx, { x, y }: Point): void {
  const left = x - TOWER_WIDTH / 2

  for (const [dx, rise, width, height, seed, label] of TOWER) {
    drawParcel(
      ctx,
      { x: left + dx, bottom: y - rise, width, height, area: 'archive', wear: 'clean', label },
      () => seed,
    )
  }
}

export function drawLockedPackage(ctx: Ctx, { x, y }: Point): void {
  drawParcel(
    ctx,
    { x, bottom: y, width: 24, height: 17, area: 'archive', label: 'none' },
    () => 0.3,
  )

  for (let i = 0; i < 24; i++) {
    const chainRows = [Math.round(i * 0.66), 16 - Math.round(i * 0.66)]

    for (const dy of chainRows) {
      const linkColor = i % 3 ? '#a8aeb8' : '#5a606c'

      fillRect(ctx, linkColor, x + i, y - 17 + dy, 1, 1)
    }
  }

  fillEllipse(ctx, x + 12, y - 12, 3, 3, '#c8ccd4')
  fillRect(ctx, '#e0a83a', x + 8, y - 11, 9, 7)
  fillRect(ctx, '#ffd878', x + 8, y - 11, 9, 1)
  fillRect(ctx, '#3a2a14', x + 12, y - 9, 1, 3)
}
