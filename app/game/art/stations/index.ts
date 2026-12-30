import { areaAt, type Area, type Point } from '../../level'
import { forgeConsole } from './forgeConsole'
import { drawScreen, type ScreenColors, type ScreenRect, type Station } from './station'
import { switchboard } from './switchboard'
import { vendingMachine } from './vendingMachine'
import { weatherStation } from './weatherStation'

const STATIONS: Partial<Record<Area, Station>> = {
  forge: forgeConsole,
  peaks: weatherStation,
  service: switchboard,
}

const stationAt = (x: number): Station => STATIONS[areaAt(x)] ?? vendingMachine

export function screenOf(box: Point): ScreenRect {
  const { screen } = stationAt(box.x)

  return { ...screen, x: box.x + screen.x, y: box.y + screen.y }
}

export const signTopOf = (box: Point) => box.y + stationAt(box.x).signTop

export function drawStation(
  ctx: CanvasRenderingContext2D,
  box: Point,
  colors: ScreenColors,
  shift = 0,
): void {
  const screen = screenOf(box)

  stationAt(box.x).draw(ctx, box.x + shift, box.y, colors)
  drawScreen(ctx, { ...screen, x: screen.x + shift }, colors)
}
