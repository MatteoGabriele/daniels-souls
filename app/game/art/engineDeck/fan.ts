import { fillEllipse, fillRect, scaleColor } from '#engine/pixel'
import { ROOM } from '../serviceLayout'
import { drawHousingDetails } from './housingDetails'
import { FAN } from './layout'
import { drawPlate } from './plating'

type Ctx = CanvasRenderingContext2D

const { x: X, y: Y, radius: RADIUS, rim: RIM } = FAN
const HOUSING = { left: X - RIM - 1, top: Y - RIM + 3, width: RIM * 2 + 3 }
const ARMS = [Math.PI / 2, (Math.PI * 7) / 6, (Math.PI * 11) / 6]
const RIVETS = 20
const HUB = { radius: 11, bolts: 8 }

export function drawFanHousing(ctx: Ctx): void {
  const { left, top, width } = HOUSING

  fillRect(ctx, 'rgba(0,0,0,.45)', left - 2, top + 2, width + 4, ROOM.back - top)
  drawPlate(ctx, left, top, width, ROOM.back + 3 - top, '#46535e')
  drawPlate(ctx, left - 2, ROOM.back - 3, width + 4, 7, '#3a464f')
  drawHousingDetails(ctx, HOUSING)

  for (let y = -RIM; y <= RIM; y++) {
    for (let x = -RIM; x <= RIM; x++) {
      const distance = Math.hypot(x, y)

      if (distance <= RIM) {
        fillRect(ctx, rimTone(x, y, distance), X + x, Y + y, 1, 1)
      }
    }
  }

  for (let i = 0; i < RIVETS; i++) {
    const angle = ((i + 0.5) / RIVETS) * Math.PI * 2
    const x = X + Math.cos(angle) * (RIM - 2.5)
    const y = Y + Math.sin(angle) * (RIM - 2.5)

    fillRect(ctx, '#1c252c', x, y + 1, 1, 1)
    fillRect(ctx, '#b4c4ce', x, y, 1, 1)
  }
}

function rimTone(x: number, y: number, distance: number): string {
  if (distance <= RADIUS) {
    return '#05080b'
  }

  const facing = -(x + y) / (distance * Math.SQRT2)

  if (distance > RIM - 1) {
    return scaleColor('#7e909c', 0.75 + facing * 0.5)
  }

  if (distance > RADIUS + 1) {
    return scaleColor('#5d6e7a', 0.95 + facing * 0.3)
  }

  return scaleColor('#2a353d', 0.9 - facing * 0.5)
}

export function drawFanBracket(ctx: Ctx): void {
  for (const angle of ARMS) {
    drawArm(ctx, angle)
  }

  const { radius, bolts } = HUB

  fillEllipse(ctx, X + 1, Y + 2, radius + 1, radius + 1, 'rgba(2,5,8,.5)')
  fillEllipse(ctx, X, Y, radius, radius, '#1b242b')
  fillEllipse(ctx, X, Y, radius - 1, radius - 1, '#3b4852')
  fillEllipse(ctx, X - 1, Y - 1, radius - 3, radius - 3, '#4a5964')

  for (let i = 0; i < bolts; i++) {
    const angle = ((i + 0.5) / bolts) * Math.PI * 2

    fillRect(
      ctx,
      '#93a6b2',
      X + Math.cos(angle) * (radius - 2.5),
      Y + Math.sin(angle) * (radius - 2.5),
      1,
      1,
    )
  }

  fillEllipse(ctx, X, Y, 4, 4, '#222c34')
  fillEllipse(ctx, X, Y, 3, 3, '#5f717d')
  fillEllipse(ctx, X - 1, Y - 1, 1, 1, '#8fa3b0')
}

function drawArm(ctx: Ctx, angle: number): void {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)

  for (let y = -RADIUS; y <= RADIUS; y++) {
    for (let x = -RADIUS; x <= RADIUS; x++) {
      const along = x * cos + y * sin
      const across = y * cos - x * sin
      const half = 2.4 + (1 - along / RADIUS) * 1.6

      if (along < 0 || Math.hypot(x, y) > RADIUS || Math.abs(across) > half) {
        continue
      }

      const light = -(y + x * 0.4) + along * (sin + cos * 0.4)

      const isEdge = Math.abs(across) > half - 1
      const edgeColor = light > 0 ? '#64757f' : '#0f161b'
      const armColor = isEdge ? edgeColor : '#303c45'

      fillRect(ctx, armColor, X + x, Y + y, 1, 1)
    }
  }
}
