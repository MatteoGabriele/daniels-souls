import { addGlow, fillRect } from '#engine/pixel'
import { drawMoths } from '../details/moths'
import { CAMPUS_LAMPS, lampHeadY } from '../lamps'
import { CHARGER } from './carport'
import { drawPorchLight } from './entrance'
import { CUT_X, FAIRY_LIGHTS, FLOOR, KIOSK, MAST, PLAZA_LEFT } from './layout'
import { viewport } from '../../viewport'

type Ctx = CanvasRenderingContext2D

const BULB_GAP = 7

const BULBS = FAIRY_LIGHTS.slice(1).flatMap((to, i) => {
  const from = FAIRY_LIGHTS[i] ?? to
  const count = Math.floor((to.x - from.x) / BULB_GAP)

  const bulbs = Array.from({ length: count }, (_, k) => {
    const t = (k + 0.5) / count
    const sag = 7 * (1 - Math.abs(2 * t - 1))

    return {
      x: from.x + (to.x - from.x) * t,
      y: from.y + (to.y - from.y) * t + sag + 1,
    }
  })

  return bulbs
})

export function drawCampusLife(ctx: Ctx, clock: number, viewX: number): void {
  if (viewX > CUT_X || viewX + viewport.width < PLAZA_LEFT) {
    return
  }

  for (const bulb of BULBS) {
    fillRect(ctx, '#ffdc98', bulb.x, bulb.y, 1, 2)
    addGlow(ctx, 'rgba(255,196,110,.3)', bulb.x, bulb.y, 4, 0.8)
  }

  if (Math.floor(clock * 0.8) % 2 === 0) {
    fillRect(ctx, '#ff4a3a', MAST.x, MAST.top - 1, 1, 1)
    addGlow(ctx, 'rgba(255,60,40,.5)', MAST.x, MAST.top - 1, 6, 0.8)
  }

  const charge = Math.floor(clock * 1.5) % 4

  for (let i = 0; i < 3; i++) {
    const barColor = i < charge ? '#3aff8a' : '#144a2c'

    fillRect(ctx, barColor, CHARGER.x, CHARGER.y + 5 - i, 4, 1)
  }

  drawSteam(ctx, KIOSK.left + 21, KIOSK.roof + 28, clock)

  for (const x of CAMPUS_LAMPS) {
    drawMoths(ctx, x + 1, lampHeadY(FLOOR) + 3, clock + x)
  }

  drawPorchLight(ctx)
}

function drawSteam(ctx: Ctx, x: number, y: number, clock: number): void {
  for (let i = 0; i < 4; i++) {
    const rise = (clock * 0.5 + i / 4) % 1

    ctx.globalAlpha = 0.5 * (1 - rise)
    fillRect(ctx, '#fff4e0', x + Math.sin(rise * 6 + i) * 1.5, y - rise * 8, 1, 1)
  }

  ctx.globalAlpha = 1
}
