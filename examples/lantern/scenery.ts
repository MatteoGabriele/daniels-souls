import { BRICK, drawDamp, drawPlanks, drawRun, drawStreaks, layCourses } from '#engine/materials'
import { context2d, createCanvas, fillRect } from '#engine/pixel'
import { FLOOR, kindAt, ROOM, TILE } from './room.ts'

type Ctx = CanvasRenderingContext2D

export const WALL_COLOR = '#2a2634'
const STONE_COLOR = '#3c3644'
const WOOD_COLOR = '#5a4030'
const PIPE_COLOR = '#4a4038'
const PLATFORM_HEIGHT = 5
const BRACKET = { width: 2, height: 6 }

export function drawWall(ctx: Ctx, width: number, height: number): void {
  const wall = { left: 0, top: 0, width, height }

  layCourses(ctx, wall, { ...BRICK, color: WALL_COLOR })
  drawStreaks(ctx, wall, Math.round(width / 40), 3)
}

function drawPlatform(ctx: Ctx, from: number, to: number, row: number): void {
  const left = from * TILE
  const top = row * TILE
  const width = (to - from) * TILE

  drawPlanks(ctx, { left, top, width, height: PLATFORM_HEIGHT }, WOOD_COLOR, PLATFORM_HEIGHT)

  const posts = [left + 6, left + width - 8]

  for (const x of posts) {
    fillRect(ctx, '#1e1a22', x, top + PLATFORM_HEIGHT, BRACKET.width, BRACKET.height)
  }
}

function drawTiles(ctx: Ctx): void {
  for (let row = 0; row < ROOM.rows; row++) {
    for (let col = 0; col < ROOM.columns; col++) {
      const kind = kindAt(col, row)

      if (kind === 'solid') {
        const tile = { left: col * TILE, top: row * TILE, width: TILE, height: TILE }

        layCourses(ctx, tile, { ...BRICK, height: 8, color: STONE_COLOR, seed: 9, originY: 0 })
      }

      if (kind !== 'platform' || kindAt(col - 1, row) === 'platform') {
        continue
      }

      let end = col

      while (kindAt(end, row) === 'platform') {
        end++
      }

      drawPlatform(ctx, col, end, row)
    }
  }
}

/** Draws the room once, so that each frame copies one image. */
export function bakeRoom(): HTMLCanvasElement {
  const canvas = createCanvas(ROOM.width, ROOM.height)
  const ctx = context2d(canvas)

  drawWall(ctx, ROOM.width, ROOM.height)
  drawRun(ctx, { x: TILE, y: 26, length: ROOM.width - TILE * 2, size: 5, color: PIPE_COLOR }, 72)
  drawTiles(ctx)
  drawDamp(ctx, 'rgba(8,8,14,.5)', TILE, FLOOR, ROOM.width - TILE * 2)

  return canvas
}
