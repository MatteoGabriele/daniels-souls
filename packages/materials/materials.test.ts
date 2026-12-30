import { describe, expect, it } from 'vite-plus/test'
import { boundsOf, checkFlatAreas, checkPixelSize, checkTones, paint } from '../checks/index.ts'
import { fillRect } from '../pixel/index.ts'
import {
  BLOCK,
  BRICK,
  closeTone,
  darker,
  drawHazard,
  drawPanels,
  drawPlanks,
  drawRun,
  layCourses,
  lighter,
  rockTone,
  SLAB,
  type Surface,
} from './index.ts'

type Draw = (ctx: CanvasRenderingContext2D, area: Surface) => void

const COLOR = '#6e665b'
const AREA: Surface = { left: 7, top: 5, width: 100, height: 60 }

function fillRock(ctx: CanvasRenderingContext2D, { left, top, width, height }: Surface): void {
  for (let y = top; y < top + height; y++) {
    for (let x = left; x < left + width; x++) {
      fillRect(ctx, rockTone(x, y, COLOR), x, y, 1, 1)
    }
  }
}

const SURFACES: [string, Draw][] = [
  ['bricks', (ctx, area) => layCourses(ctx, area, { ...BRICK, color: COLOR })],
  ['blocks', (ctx, area) => layCourses(ctx, area, { ...BLOCK, color: COLOR })],
  ['slabs', (ctx, area) => layCourses(ctx, area, { ...SLAB, color: COLOR })],
  ['panels', (ctx, area) => drawPanels(ctx, area, { color: COLOR, width: 30, height: 20 })],
  ['planks', (ctx, area) => drawPlanks(ctx, area, COLOR, 8)],
  ['rock', fillRock],
]

describe.each(SURFACES)('%s', (_, draw) => {
  const painting = paint(120, 80, (ctx) => draw(ctx, AREA))

  it('fills its area and does not draw outside', () => {
    expect(boundsOf(painting)).toEqual({ left: 7, top: 5, right: 106, bottom: 64 })
  })

  it('stays on the pixel grid and near its main color', () => {
    expect(checkPixelSize(painting)).toEqual([])
    expect(checkTones(painting, [0x6e, 0x66, 0x5b, 1])).toEqual([])
  })

  it('has no large flat area', () => {
    expect(checkFlatAreas(painting, 16)).toEqual([])
  })
})

describe('tones', () => {
  it('keeps the same tone for the same pick', () => {
    expect(closeTone(COLOR, 0.5)).toBe(closeTone(COLOR, 0.5))
    expect(closeTone(COLOR, 0)).not.toBe(closeTone(COLOR, 0.5))
  })

  it('does not change a color with a share of 0', () => {
    expect(lighter(COLOR, 0)).toBe(COLOR)
    expect(darker(COLOR, 0)).toBe(COLOR)
  })
})

const paintRun = (upright: boolean, collarGap = 0) => {
  const painting = paint(60, 60, (ctx) =>
    drawRun(ctx, { x: 10, y: 10, length: 40, size: 6, color: COLOR, upright }, collarGap),
  )

  return painting
}

describe('drawRun', () => {
  it('draws a pipe in both directions', () => {
    expect(boundsOf(paintRun(false))).toEqual({ left: 10, top: 10, right: 49, bottom: 15 })
    expect(boundsOf(paintRun(true))).toEqual({ left: 10, top: 10, right: 15, bottom: 49 })
  })

  it('adds collars that are one pixel wider on each side', () => {
    expect(boundsOf(paintRun(false, 20))).toEqual({ left: 10, top: 9, right: 49, bottom: 16 })
  })
})

describe('drawHazard', () => {
  it('draws stripes of 4 pixels in two colors', () => {
    const painting = paint(16, 4, (ctx) =>
      drawHazard(ctx, { left: 0, top: 0, width: 16, height: 4 }, '#000000', '#ffffff'),
    )

    expect(painting.at(3, 0)).toEqual([255, 255, 255, 1])
    expect(painting.at(4, 0)).toEqual([0, 0, 0, 1])
    expect(painting.at(3, 1)).toEqual([0, 0, 0, 1])
  })
})
