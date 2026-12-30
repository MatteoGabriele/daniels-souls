import { noise } from '#engine/math'
import { addGlow, fillRect } from '#engine/pixel'
import { TIMES } from '../../bookcase'
import { watchHatch } from '../../level'
import type { World } from '../../world'
import { drawCornerLife } from '../adminCorner/life'
import { drawDrip } from '../details/drip'
import { drawHatchLamp } from '../hatch'
import { drawCableLights } from './cables'
import { FEEDS, noPicture, type FeedScene } from './feeds'
import { BUCKET_X, CONSOLE, FLOOR, LEFT, REELS, RIGHT, ROOF, SCREEN, SCREENS } from './layout'

type Ctx = CanvasRenderingContext2D

const SIGNAL_RETURNS = TIMES.drop + 0.6

export function drawWatchRoomLife(ctx: Ctx, world: World): void {
  const { clock, player, save, bookcase } = world
  const isDisturbed = bookcase.time !== null && bookcase.time < SIGNAL_RETURNS

  const scene = {
    clock,
    danielShare: (player.x - LEFT) / (RIGHT - LEFT),
    isLadderDown: save.ladderDown,
  }

  drawCableLights(ctx, clock)
  SCREENS.forEach((_, i) => drawFeed(ctx, i, scene, isDisturbed))
  addGlow(ctx, 'rgba(90,220,180,.28)', CONSOLE.left + 36, 126, 44, 0.8)

  for (const { x, y } of REELS) {
    fillRect(
      ctx,
      '#e8dcbc',
      x + Math.round(Math.cos(clock * 3) * 2),
      y + Math.round(Math.sin(clock * 3) * 2),
      1,
      1,
    )
  }

  drawDrip(
    ctx,
    { x: BUCKET_X + 4, from: ROOF + 1, to: FLOOR - 6, period: 3.7, color: '#8ab8b0' },
    clock,
  )

  drawHatchLamp(ctx, watchHatch)
  drawCornerLife(ctx, world)
}

function drawFeed(ctx: Ctx, i: number, scene: FeedScene, isDisturbed: boolean): void {
  const screen = SCREENS[i]

  if (!screen) {
    return
  }

  const { width, height } = SCREEN
  const left = screen.x + 1
  const top = screen.y + 1
  const isLost = isDisturbed && noise(i * 9 + Math.floor(scene.clock * 5)) > 0.35
  const feed = isLost ? noPicture : FEEDS[i]

  ctx.save()
  ctx.beginPath()
  ctx.rect(left, top, width, height)
  ctx.clip()
  feed?.((color, x, y, w = 1, h = 1) => fillRect(ctx, color, left + x, top + y, w, h), scene)

  for (let row = 1; row < height; row += 2) {
    fillRect(ctx, 'rgba(0,0,0,.18)', left, top + row, width, 1)
  }

  fillRect(ctx, 'rgba(255,255,255,.22)', left + 1, top + 1, 2, 1)
  ctx.restore()
}
