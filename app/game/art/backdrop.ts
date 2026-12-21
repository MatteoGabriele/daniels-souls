import { VIEW_WIDTH, WORLD_HEIGHT } from '../constants'
import { context2d, fillEllipse, fillRect, seededRandom } from '../pixel'

export const CITY_WIDTH = 640

export function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return [canvas, context2d(canvas)]
}

export function bakeSky(): HTMLCanvasElement {
  const random = seededRandom(7)
  const [canvas, ctx] = createCanvas(VIEW_WIDTH, WORLD_HEIGHT)
  for (let y = 0; y < WORLD_HEIGHT; y++) fillRect(ctx, y < 60 ? '#0e0818' : y < 120 ? '#180c24' : '#26102a', 0, y, VIEW_WIDTH, 1)
  for (let i = 0; i < 70; i++) fillRect(ctx, random() > 0.7 ? '#ffffff' : '#8a7aa8', random() * VIEW_WIDTH, random() * 110, 1, 1)
  fillEllipse(ctx, 262, 34, 13, 13, '#e8dcc0')
  fillEllipse(ctx, 267, 31, 11, 11, '#0e0818')
  return canvas
}

export function bakeCity(): HTMLCanvasElement {
  const random = seededRandom(11)
  const [canvas, ctx] = createCanvas(CITY_WIDTH, WORLD_HEIGHT)
  for (let x = 0; x < CITY_WIDTH; x += 8) {
    const height = 30 + Math.floor(random() * 60)
    fillRect(ctx, '#0a0510', x, WORLD_HEIGHT - height, 8, height)
    for (let k = 0; k < 4; k++) {
      if (random() > 0.6) fillRect(ctx, '#5a4020', x + 2 + Math.floor(random() * 4), WORLD_HEIGHT - height + 4 + Math.floor(random() * (height - 8)), 1, 1)
    }
  }
  return canvas
}
