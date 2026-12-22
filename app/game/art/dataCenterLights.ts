import { addGlow, drawText, fillRect } from '../pixel'
import type { Point } from '../level'
import { UNPLUG } from '../unplug'
import { DC_CENTER, DISPLAY, LEDS, LIGHT_STRIPS, RACKS, SOCKET } from './dataCenter'

type Ctx = CanvasRenderingContext2D

const TRAY_Y = 34
const RACK_STEP = 0.06
const CABLE = '#1a1a1e'

const rackOff = (unplug: number | null, index: number) =>
  unplug !== null && unplug >= UNPLUG.cut + (RACKS.length - 1 - index) * RACK_STEP

export function drawDataCenterLights(ctx: Ctx, clock: number, unplug: number | null, plug: Point): void {
  for (const led of LEDS) {
    if (rackOff(unplug, led.rack)) continue
    if (Math.floor(clock * led.rate + led.phase) % 4 === 0) continue
    fillRect(ctx, led.color, led.x, led.y, 1, 1)
  }
  const lit = unplug === null || unplug < UNPLUG.cut
  if (lit) for (const x of LIGHT_STRIPS) addGlow(ctx, 'rgba(160,210,255,.35)', x + 8, 30, 14, 0.5)
  drawDisplay(ctx, clock, unplug)
  drawPlug(ctx, plug, unplug === null || unplug < UNPLUG.pull)
}

function drawDisplay(ctx: Ctx, clock: number, unplug: number | null): void {
  const { x, y } = DISPLAY
  if (unplug !== null && unplug >= UNPLUG.cut) {
    if (unplug < UNPLUG.cut + 0.4) drawText(ctx, 'AGENTS 0', x + 18, y + 9, '#ff4a4a')
    return
  }
  drawText(ctx, 'AGENTS ONLINE', x + 10, y + 4, '#7ae8ff')
  drawText(ctx, String(9000 + (Math.floor(clock * 7) % 1000)), x + 28, y + 13, '#3aff8a')
  addGlow(ctx, 'rgba(90,200,255,.3)', DC_CENTER, y + 12, 40, 0.5)
}

function drawPlug(ctx: Ctx, plug: Point, plugged: boolean): void {
  const drop = plug.y - TRAY_Y
  for (let i = 0; i <= drop; i++) {
    const x = Math.round(SOCKET.x + (plug.x - SOCKET.x) * (i / drop))
    fillRect(ctx, CABLE, x - 1, TRAY_Y + i, 3, 1)
  }
  fillRect(ctx, CABLE, plug.x - 5, plug.y, 10, 9)
  fillRect(ctx, '#3a3a42', plug.x - 5, plug.y, 10, 1)
  const prongs = plugged ? Math.min(3, Math.round(plug.y - SOCKET.y - 1)) : 3
  if (prongs > 0) for (const dx of [-3, 2]) fillRect(ctx, '#c8ccd4', plug.x + dx, plug.y + 9, 1, prongs)
  if (plugged) addGlow(ctx, 'rgba(255,80,60,.5)', SOCKET.x, SOCKET.y - 12, 26, 0.5)
}
