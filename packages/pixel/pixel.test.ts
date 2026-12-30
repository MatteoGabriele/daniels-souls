import { describe, expect, it } from 'vite-plus/test'
import { boundsOf, paint } from '../checks/index.ts'
import {
  createViewport,
  ditherAt,
  drawRing,
  drawSprite,
  drawText,
  fillEllipse,
  mixColor,
  recolor,
  scaleColor,
  shrinkSprite,
} from './index.ts'

const RED = [255, 0, 0, 1]
const BLUE = [0, 0, 255, 1]

describe('colors', () => {
  it('mixes two colors', () => {
    expect(mixColor('#000000', '#ff8040', 0)).toBe('#000000')
    expect(mixColor('#000000', '#ff8040', 0.5)).toBe('#804020')
    expect(mixColor('#000000', '#ff8040', 1)).toBe('#ff8040')
  })

  it('scales a color and stops at full brightness', () => {
    expect(scaleColor('#804020', 0.5)).toBe('#402010')
    expect(scaleColor('#804020', 3)).toBe('#ffc060')
  })
})

describe('sprites', () => {
  const rows = ['ab.', 'a..']
  const palette = { a: '#ff0000', b: '#0000ff' }

  it('draws one pixel for each character with a color', () => {
    const painting = paint(5, 4, (ctx) => drawSprite(ctx, rows, palette, 1, 1))

    expect(painting.at(1, 1)).toEqual(RED)
    expect(painting.at(2, 1)).toEqual(BLUE)
    expect(painting.at(3, 1)).toBeNull()
    expect(boundsOf(painting)).toEqual({ left: 1, top: 1, right: 2, bottom: 2 })
  })

  it('flips a sprite inside its own width', () => {
    const painting = paint(3, 2, (ctx) => drawSprite(ctx, rows, palette, 0, 0, true))

    expect(painting.at(2, 0)).toEqual(RED)
    expect(painting.at(1, 0)).toEqual(BLUE)
    expect(painting.at(0, 0)).toBeNull()
  })

  it('gives all characters one color', () => {
    expect(recolor(palette, '#ffffff')).toEqual({ a: '#ffffff', b: '#ffffff' })
  })

  it('removes rows and columns to make a sprite smaller', () => {
    expect(shrinkSprite(['aabb', 'aabb', 'ccdd', 'ccdd'], 0.5)).toEqual(['ab', 'cd'])
  })
})

describe('shapes', () => {
  it('draws an ellipse around its center', () => {
    const painting = paint(21, 21, (ctx) => fillEllipse(ctx, 10, 10, 6, 3, '#ff0000'))

    expect(boundsOf(painting)).toEqual({ left: 4, top: 7, right: 16, bottom: 13 })
  })

  it('draws a ring with an empty center', () => {
    const painting = paint(21, 21, (ctx) => drawRing(ctx, 10, 10, 6, '#ff0000', 0.5))

    expect(boundsOf(painting)).toEqual({ left: 4, top: 7, right: 16, bottom: 13 })
    expect(painting.at(10, 10)).toBeNull()
  })
})

describe('drawText', () => {
  it('draws glyphs of 3 × 5 pixels with a gap of one pixel', () => {
    const painting = paint(12, 6, (ctx) => drawText(ctx, 'HI', 0, 0, '#ff0000'))

    expect(boundsOf(painting)).toEqual({ left: 0, top: 0, right: 6, bottom: 4 })
    expect(painting.at(3, 2)).toBeNull()
  })

  it('leaves a space for a character without a glyph', () => {
    const painting = paint(12, 6, (ctx) => drawText(ctx, '?H', 0, 0, '#ff0000'))

    expect(boundsOf(painting)?.left).toBe(4)
  })
})

describe('createViewport', () => {
  it('fits the width to the screen between its limits', () => {
    const viewport = createViewport({ height: 180, minWidth: 320, maxWidth: 426 })

    const widthFor = (aspect: number): number => {
      viewport.fit(aspect)

      return viewport.width
    }

    expect(widthFor(1)).toBe(320)
    expect(widthFor(2)).toBe(360)
    expect(widthFor(3)).toBe(426)
    expect(widthFor(2.017) % 2).toBe(0)
  })
})

describe('ditherAt', () => {
  it('uses 16 different levels in each block of 4 by 4 pixels', () => {
    const levels = new Set<number>()

    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        levels.add(ditherAt(x, y))
      }
    }

    expect(levels.size).toBe(16)
    expect(Math.min(...levels)).toBe(-0.5)
    expect(Math.max(...levels)).toBeLessThan(0.5)
  })

  it('repeats the pattern, also left of zero', () => {
    expect(ditherAt(5, 6)).toBe(ditherAt(1, 2))
    expect(ditherAt(-3, -2)).toBe(ditherAt(1, 2))
  })
})
