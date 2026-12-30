import { inflateSync } from 'node:zlib'
import { describe, expect, it } from 'vite-plus/test'
import {
  ball,
  composeSheet,
  encodePng,
  limb,
  part,
  shadePixels,
  slab,
  tracePixels,
  type Materials,
  type ModelView,
  type Rgb,
  type Shape,
} from './index.ts'

const RED: Rgb = [255, 0, 0]
const BLUE: Rgb = [0, 0, 255]
const style = { tones: 4, texture: 0, smoothing: 0, rim: 0, rimColor: '#ffffff' }
const view: ModelView = { width: 16, height: 16, footX: 8, footY: 16, scale: 1, tilt: 0, style }
const materials: Materials = { clay: { ramp: ['#200000', '#600000', '#a00000', '#ff0000'] } }

describe('shapes', () => {
  it.each([
    ['ball', ball([0, 0, 0], [2, 2, 2], 'clay'), [5, 0, 0]],
    ['limb', limb([0, 0, 0], [0, 10, 0], 1, 1, 'clay'), [4, 5, 0]],
    ['slab', slab(-4, 4, 2, 2, 0, 2, 0.5, 'clay'), [0, 5, 0]],
  ] as const)('measures the distance to a %s', (_, shape: Shape, [x, y, z]) => {
    expect(shape.distance(shape, x, y, z)).toBeCloseTo(3)
  })

  it('accepts a shape that the model defines', () => {
    const wall: Shape = { distance: (_, x) => x - 1, material: 'clay', blend: 0 }
    const traced = tracePixels([part([wall], { bound: [0, 0, 0, 50] })], materials, view)

    expect([traced[4]?.key, traced[12]]).toEqual(['clay', null])
  })
})

describe('tracePixels', () => {
  const parts = [part([ball([0, 8, 0], [5, 5, 5], 'clay')], { bound: [0, 8, 0, 5] })]
  const traced = tracePixels(parts, materials, view)

  it('fills only the pixels of the model', () => {
    expect(traced[0]).toBeNull()
    expect(traced[8 * 16 + 8]?.key).toBe('clay')
  })

  it('puts the light at the top left', () => {
    const light = traced[5 * 16 + 5]
    const dark = traced[11 * 16 + 11]

    expect(light?.plain).toBeGreaterThan(dark?.plain ?? Infinity)
  })

  it('uses only the colors of the ramp', () => {
    const shaded = shadePixels(traced, materials, view.width, style)
    const visibleColors = shaded.filter((color) => color !== null)
    const reds = visibleColors.map(([red]) => red)

    const levels = [0x20, 0x60, 0xa0, 0xff]
    const usesOnlyLevels = reds.every((red) => levels.includes(red))

    expect(usesOnlyLevels).toBe(true)
  })

  it('reports a missing material', () => {
    expect(() => tracePixels(parts, {}, view)).toThrow('"clay"')
  })
})

describe('sheets', () => {
  it('puts the frames in rows and columns', () => {
    const sheet = composeSheet([[RED], [BLUE], [RED]], { width: 1, height: 1 }, 2)

    expect(sheet).toEqual([RED, BLUE, RED, null])
  })

  it('writes the palette numbers of the pixels', () => {
    const png = encodePng(2, [RED, null, BLUE, RED])
    const data = png.indexOf('IDAT')
    const rows = inflateSync(png.subarray(data + 4, data + 4 + png.readUInt32BE(data - 4)))

    expect([...rows]).toEqual([0, 1, 0, 0, 2, 1])
  })

  it('rejects more colors than the palette can hold', () => {
    const colors = Array.from({ length: 300 }, (_, i): Rgb => [i % 256, Math.floor(i / 256), 0])

    expect(() => encodePng(300, colors)).toThrow('limit')
  })
})
