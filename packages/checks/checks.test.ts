import { describe, expect, it } from 'vite-plus/test'
import {
  boundsOf,
  checkFlatAreas,
  checkFloorContact,
  checkHeight,
  checkPixelSize,
  checkSprite,
  checkTones,
  paint,
} from './index.ts'

type Rect = [x: number, y: number, width: number, height: number, color?: string]

const paintRects = (...rects: Rect[]) => {
  const painting = paint(20, 20, (ctx) => {
    for (const [x, y, width, height, color = '#406080'] of rects) {
      ctx.fillStyle = color
      ctx.fillRect(x, y, width, height)
    }
  })

  return painting
}

describe('paint', () => {
  it('finds the edges of a drawing', () => {
    expect(boundsOf(paintRects([3, 4, 5, 6]))).toEqual({ left: 3, top: 4, right: 7, bottom: 9 })
    expect(boundsOf(paintRects())).toBeNull()
  })

  it('mixes a transparent color with the color below', () => {
    const painting = paintRects([0, 0, 1, 1, '#000'], [0, 0, 1, 1, 'rgba(200,100,0,.5)'])

    expect(painting.at(0, 0)).toEqual([100, 50, 0, 1])
  })

  it('reports a color that it does not support', () => {
    expect(() => paintRects([0, 0, 1, 1, 'red'])).toThrow('"red"')
  })
})

describe('checkFloorContact', () => {
  it('accepts a box on the floor', () => {
    expect(checkFloorContact(paintRects([2, 10, 6, 6]), { floor: 16, isFlat: true })).toEqual([])
  })

  it.each([
    ['below', 11],
    ['above', 8],
  ])('finds a thing that is %s the floor', (word, top) => {
    expect(checkFloorContact(paintRects([2, top, 6, 6]), { floor: 16 })[0]).toContain(word)
  })

  it('finds a corner in the air', () => {
    const problems = checkFloorContact(paintRects([2, 10, 6, 5], [2, 15, 4, 1]), {
      floor: 16,
      isFlat: true,
    })

    expect(problems).toEqual(['The bottom edge hangs in the air at x 6, 7.'])
  })
})

describe('checkHeight', () => {
  it('compares a person with the real world', () => {
    const scale = { meters: 1.8, pixelsPerMeter: 5 }

    expect(checkHeight(paintRects([0, 0, 4, 9]), scale)).toEqual([])
    expect(checkHeight(paintRects([0, 0, 4, 15]), scale)).toHaveLength(1)
  })
})

describe('checkPixelSize', () => {
  it('finds a rectangle between two pixels', () => {
    expect(checkPixelSize(paintRects([1, 1, 2, 2]))).toEqual([])
    expect(checkPixelSize(paintRects([1.5, 1, 2, 2]))).toHaveLength(1)
  })
})

describe('checkSprite', () => {
  it('finds uneven rows and missing colors', () => {
    expect(checkSprite(['.a.', 'aaa'], { a: '#fff' })).toEqual([])
    expect(checkSprite(['.a.', 'ab'], { a: '#fff' })).toHaveLength(2)
  })
})

describe('the surface checks', () => {
  it('finds a large square of one color', () => {
    const problems = checkFlatAreas(paintRects([2, 3, 10, 12]), 9)

    expect(problems).toEqual(['The square at 2, 3 has 10 × 10 px in one color. The limit is 9.'])
  })

  it('accepts a surface with joints', () => {
    const rows = [0, 5, 10, 15]
    const joints: Rect[] = rows.map((y) => [0, y, 20, 1, '#111111'])

    expect(checkFlatAreas(paintRects([0, 0, 20, 20], ...joints), 4)).toEqual([])
  })

  it('finds a surface that is brighter than its main color', () => {
    const painting = paintRects([0, 0, 10, 10, '#808080'])

    expect(checkTones(painting, [128, 128, 128, 1])).toEqual([])
    expect(checkTones(painting, [40, 40, 40, 1])[0]).toContain('brighter')
  })
})
