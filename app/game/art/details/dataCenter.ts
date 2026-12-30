import { drawText, fillRect } from '#engine/pixel'
import { ROWS, TILE } from '../../constants'
import { UNPLUG } from '../../unplug'
import { SOCKET } from '../dataCenter'
import { drawGauge, drawNeedle } from './gauge'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE
const METER_NUMBERS = [0, 1, 2]
const METERS = METER_NUMBERS.map((i) => ({ x: SOCKET.x + 44 + i * 16, y: SOCKET.y + 18 }))
const TRIANGLE = { x: SOCKET.x - 46, y: SOCKET.y - 4 }

export function drawDataCenterDetails(ctx: Ctx): void {
  for (const meter of METERS) {
    drawGauge(ctx, meter)
    fillRect(ctx, '#5a606c', meter.x - 3, meter.y + 9, 7, 11)
    fillRect(ctx, '#0a0c12', meter.x - 1, meter.y + 11, 3, 7)
    fillRect(ctx, '#e04a3a', meter.x - 1, meter.y + 11, 3, 3)
  }

  for (let row = 0; row < 11; row++) {
    fillRect(
      ctx,
      '#e8c02a',
      TRIANGLE.x - Math.floor(row / 2),
      TRIANGLE.y + row,
      Math.floor(row / 2) * 2 + 1,
      1,
    )
  }

  for (const [dx, dy, width] of [
    [0, 3, 1],
    [-1, 5, 3],
    [0, 6, 1],
    [0, 8, 1],
  ] as const) {
    fillRect(ctx, '#14161c', TRIANGLE.x + dx, TRIANGLE.y + dy, width, 1)
  }

  drawText(ctx, '9000 V', TRIANGLE.x - 11, TRIANGLE.y + 14, '#e8c02a')
}

export function drawDataCenterFloor(ctx: Ctx): void {
  const mop = 5742

  fillRect(ctx, '#e8b81a', mop, FLOOR - 9, 12, 9)
  fillRect(ctx, '#ffe07a', mop - 1, FLOOR - 10, 14, 1)

  for (let i = 0; i < 24; i++) {
    fillRect(ctx, '#c89a68', mop + 6 + i * 0.25, FLOOR - 8 - i, 1, 1)
  }
}

export function drawDataCenterDetailLife(ctx: Ctx, clock: number, unplug: number | null): void {
  const powered = unplug === null || unplug < UNPLUG.cut

  METERS.forEach((meter, i) => {
    let level: number

    if (powered) {
      level = 0.75 + Math.sin(clock * (5 + i * 2)) * 0.06
    } else {
      level = 0.02
    }

    return drawNeedle(ctx, meter, level)
  })
}
