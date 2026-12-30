import { addGlow, drawSprite, fillRect, type SpriteRows } from '#engine/pixel'
import { BACK_DOOR_X } from '../level'
import { ENTRANCE, riseTime, type Rise } from '../rise'
import { drawDaniel, LOOK_COLORS, type LegPose, type Look } from '../sprites'

type Ctx = CanvasRenderingContext2D

const DOOR = { panel: '#4a3424', shade: '#3a2818', knob: '#c8a050' }
const ANGER: SpriteRows = ['.r.r.', 'rr.rr', '.....', 'rr.rr', '.r.r.']
const ANGER_COLORS = { r: '#ff3a3a' }
const FLASH_TIME = 0.4

const clamp = (value: number) => Math.max(0, Math.min(1, value))

export function drawEntrance(ctx: Ctx, rise: Rise, look: Look): void {
  const time = riseTime(rise)

  if (time < 0) {
    drawClosedDoor(ctx, rise.y)

    return
  }

  if (time < FLASH_TIME) {
    addGlow(ctx, 'rgba(255,190,110,.6)', BACK_DOOR_X, rise.y - 14, 40, 1 - time / FLASH_TIME)
  }

  const walk = clamp((time - ENTRANCE.step) / (ENTRANCE.arrive - ENTRANCE.step))
  const x = Math.round(BACK_DOOR_X + (rise.x - BACK_DOOR_X) * walk)
  const walking = walk > 0 && walk < 1
  const step: LegPose = Math.floor(time * 9) % 2 ? 'stepA' : 'stepB'
  const legs: LegPose = walking ? step : 'stand'
  const isStepping = walking && legs === 'stepA'
  const bob = isStepping ? -1 : 0

  drawDaniel(ctx, {
    x,
    y: rise.y + bob,
    facing: 1,
    legs,
    arm: 'rest',
    look,
    palette: LOOK_COLORS[look],
  })

  if (Math.floor(time * 4) % 2 === 0) {
    drawSprite(ctx, ANGER, ANGER_COLORS, x + 4, rise.y - 25 + bob)
  }
}

function drawClosedDoor(ctx: Ctx, floor: number): void {
  fillRect(ctx, DOOR.panel, BACK_DOOR_X - 7, floor - 28, 14, 28)
  fillRect(ctx, DOOR.shade, BACK_DOOR_X - 7, floor - 28, 1, 28)

  const hingeRows = [floor - 24, floor - 12]

  for (const y of hingeRows) {
    fillRect(ctx, DOOR.shade, BACK_DOOR_X - 4, y, 8, 8)
  }

  fillRect(ctx, DOOR.knob, BACK_DOOR_X + 4, floor - 14, 1, 2)
  fillRect(ctx, '#ffb860', BACK_DOOR_X - 7, floor - 1, 14, 1)
}
