import { addGlow, drawRing, fillEllipse, fillRect } from '#engine/pixel'
import { ventValve } from '../../level'
import { valveAngle } from '../../valveWheel'
import type { World } from '../../world'
import { VALVE } from './layout'

type Ctx = CanvasRenderingContext2D

const { wheelY: WHEEL_Y, radius: RADIUS, gaugeY: GAUGE_Y } = VALVE
const SPOKES = 3

export function drawValveLife(ctx: Ctx, world: World): void {
  const { x } = ventValve
  const angle = valveAngle(world)

  fillEllipse(ctx, x + 1, WHEEL_Y + 2, RADIUS, RADIUS, 'rgba(4,8,16,.4)')
  drawRing(ctx, x, WHEEL_Y + 1, RADIUS, '#6a141a')
  drawRing(ctx, x, WHEEL_Y, RADIUS, '#d8443c')

  for (let spoke = 0; spoke < SPOKES; spoke++) {
    const turn = angle + (spoke / SPOKES) * Math.PI * 2

    for (let reach = 1; reach < RADIUS; reach++) {
      fillRect(ctx, '#b8322e', x + Math.cos(turn) * reach, WHEEL_Y + Math.sin(turn) * reach, 1, 1)
    }
  }

  fillRect(ctx, '#ff9a84', x - 2, WHEEL_Y - RADIUS, 3, 1)
  fillRect(ctx, '#e0c078', x, WHEEL_Y, 1, 1)
  drawNeedle(ctx, world)
}

function drawNeedle(ctx: Ctx, { fan, save, clock }: World): void {
  const { x } = ventValve
  const share = save.ventsOn ? Math.min(1, fan.speed / 9) : 0
  const tremble = save.ventsOn ? Math.sin(clock * 9) * 0.05 : 0
  const turn = -Math.PI * 1.2 + share * Math.PI * 1.2 + tremble

  for (let reach = 0; reach < 2; reach++) {
    fillRect(ctx, '#c8302a', x + Math.cos(turn) * reach, GAUGE_Y + Math.sin(turn) * reach, 1, 1)
  }

  addGlow(ctx, 'rgba(255,180,100,.3)', x, 138, 18, 0.6)
}
