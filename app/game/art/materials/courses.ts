import { fillRect, noise } from '../../pixel'
import { closeTone, scaleTone, type Surface } from './tone'

type Ctx = CanvasRenderingContext2D

export interface Course {
  color: string
  width: number
  height: number
  shift: number
  joint?: number
  seed?: number
  originY?: number
}

const JOINT = 0.64
const EDGE = 1.12

export const BRICK = { width: 11, height: 5, shift: 5 }
export const BLOCK = { width: 17, height: 7, shift: 8 }
export const SLAB = { width: 34, height: 16, shift: 0 }

function fillInside(ctx: Ctx, area: Surface, color: string, x: number, y: number, width: number, height: number): void {
  const [left, top] = [Math.max(x, area.left), Math.max(y, area.top)]
  const right = Math.min(x + width, area.left + area.width)
  const bottom = Math.min(y + height, area.top + area.height)
  if (right > left && bottom > top) fillRect(ctx, color, left, top, right - left, bottom - top)
}

export function layCourses(ctx: Ctx, area: Surface, { color, width, height, shift, joint = JOINT, seed = 0, originY = area.top }: Course): void {
  fillRect(ctx, scaleTone(color, joint), area.left, area.top, area.width, area.height)
  for (let row = Math.floor((area.top - originY) / height); originY + row * height < area.top + area.height; row++) {
    const y = originY + row * height
    const offset = Math.abs(row % 2) * shift
    for (let col = Math.floor((area.left - offset) / width); offset + col * width < area.left + area.width; col++) {
      const x = offset + col * width
      const tone = closeTone(color, noise(row * 41 + col * 7.3 + seed))
      fillInside(ctx, area, tone, x, y, width - 1, height - 1)
      fillInside(ctx, area, scaleTone(tone, EDGE), x, y, width - 1, 1)
    }
  }
}
