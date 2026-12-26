import { fillEllipse, fillRect } from '../../pixel'
import { drawCrab } from './crabs'
import { DESK, RACK } from './layout'
import { drawBox, drawFloorShadow, drawLine, fillShape, recede, vanishingX, type Spot } from './perspective'
import { drawCable } from './props'

type Ctx = CanvasRenderingContext2D

const DESK_DEPTH = 0.2
const DARK_METAL = { front: '#43555f', side: '#1c262e', lid: '#6c818e' }

const { x: X, top: TOP, width: WIDTH, floor: FLOOR } = DESK
export const SCREENS = {
  wide: { x: X + 17, y: 121, width: 34, height: 12 },
  tall: { x: X + 54, y: 117, width: 9, height: 16 },
  laptop: { x: X + 4, y: 128, width: 10, height: 7 },
}
export const TOWER = { x: X + 60, y: TOP + 6, width: 9, height: 11 }
export const DESK_LAMP = { x: X + 71, y: 119 }

export function drawWorkstation(ctx: Ctx): void {
  drawShelf(ctx, X + 6)
  drawRug(ctx)
  drawRack(ctx)
  drawDeskFrame(ctx)
  drawScreenFrames(ctx)
  drawDeskTools(ctx)
  drawChair(ctx, X + 34)
}

function drawShelf(ctx: Ctx, x: number): void {
  fillRect(ctx, 'rgba(0,0,0,.4)', x, 109, 50, 4)
  drawBox(ctx, { x, top: 105, width: 50, bottom: 108, depth: 0.08 }, { front: '#8a6640', side: '#52391f', lid: '#c49a68' })
  for (const [dx, height, color] of [[2, 9, '#c0583a'], [5, 8, '#28607a'], [7, 10, '#d0a860'], [10, 9, '#3a3048'], [12, 8, '#a83a4a'], [15, 9, '#4a7a6a'], [36, 8, '#d8d0b8'], [38, 9, '#28607a'], [41, 7, '#c0583a']] as const) {
    fillRect(ctx, color, x + dx, 105 - height, 2, height)
    fillRect(ctx, 'rgba(255,255,255,.25)', x + dx, 105 - height, 1, height)
  }
  drawCrab(ctx, x + 20, 105, 'teal')
  fillRect(ctx, '#a85a3a', x + 45, 101, 4, 4)
  for (const [dx, y] of [[45, 99], [47, 98], [49, 100], [44, 102], [50, 103], [50, 106], [51, 109], [50, 112]] as const) fillRect(ctx, y % 2 ? '#4a9a5a' : '#2f7048', x + dx, y, 2, 2)
}

function drawRug(ctx: Ctx): void {
  fillEllipse(ctx, X + 36, 157, 46, 6, '#162c3c')
  fillEllipse(ctx, X + 36, 157, 43, 5, '#28566a')
  fillEllipse(ctx, X + 36, 157, 35, 4, '#1c4052')
}

function drawDeskFrame(ctx: Ctx): void {
  const vanish = vanishingX(X)
  const onDesk = (dx: number, depth: number): Spot => recede({ x: X + dx, y: TOP }, depth, vanish)
  drawFloorShadow(ctx, { x: X, width: WIDTH, bottom: FLOOR, depth: DESK_DEPTH }, 8)
  fillShape(ctx, [{ x: X + 2, y: TOP + 3 }, { x: X + WIDTH - 2, y: TOP + 3 }, recede({ x: X + WIDTH - 2, y: FLOOR }, DESK_DEPTH, vanish), recede({ x: X + 2, y: FLOOR }, DESK_DEPTH, vanish)], 'rgba(4,8,16,.6)')
  drawBox(ctx, { x: X + 3, top: TOP + 3, width: 14, bottom: FLOOR, depth: 0.18 }, DARK_METAL)
  for (const y of [TOP + 7, TOP + 12]) {
    fillRect(ctx, '#1c262e', X + 3, y - 1, 14, 1)
    fillRect(ctx, '#a4b8c4', X + 8, y + 1, 4, 1)
  }
  const farLeg = recede({ x: X + WIDTH - 3, y: FLOOR }, DESK_DEPTH, vanish)
  fillRect(ctx, '#18222b', farLeg.x, TOP + 3, 1, farLeg.y - TOP - 3)
  fillRect(ctx, '#4a5c6a', X + WIDTH - 3, TOP + 3, 2, FLOOR - TOP - 3)
  drawBox(ctx, { x: TOWER.x, top: TOWER.y, width: TOWER.width, bottom: FLOOR, depth: 0.16 }, { front: '#1c2731', side: '#0c1218', lid: '#465763' })
  drawBox(ctx, { x: X, top: TOP, width: WIDTH, bottom: TOP + 3, depth: DESK_DEPTH }, { front: '#8a5c34', side: '#5a3a20', lid: '#d09c66' })
  for (const depth of [0.05, 0.1, 0.15]) drawLine(ctx, onDesk(0, depth), onDesk(WIDTH, depth), '#a87444')
  for (const [dx, from] of [[22, 0], [58, 0.05], [38, 0.1], [70, 0.15]] as const) drawLine(ctx, onDesk(dx, from), onDesk(dx, from + 0.05), '#a87444')
  drawCable(ctx, { x: X + 34, y: TOP + 4 }, { x: TOWER.x, y: TOWER.y + 3 }, 5, '#0c1218')
  drawCable(ctx, { x: X + WIDTH - 2, y: TOP + 4 }, { x: RACK.x + 2, y: 147 }, 5, '#c0583a')
}

function drawScreenFrames(ctx: Ctx): void {
  const { wide, tall, laptop } = SCREENS
  fillRect(ctx, '#0a0f14', wide.x + 14, wide.y + wide.height, 5, 3)
  fillRect(ctx, '#0a0f14', wide.x + 9, TOP - 2, 15, 1)
  fillRect(ctx, '#4a5c6a', wide.x + 9, TOP - 3, 15, 1)
  fillRect(ctx, '#0a0f14', tall.x + 3, tall.y + tall.height, 2, 3)
  fillRect(ctx, '#0a0f14', tall.x + 1, TOP - 2, 7, 1)
  fillRect(ctx, '#4a5c6a', tall.x + 1, TOP - 3, 7, 1)
  for (const { x, y, width, height } of [wide, tall, laptop]) {
    fillRect(ctx, '#0a0f14', x - 1, y - 1, width + 2, height + 2)
    fillRect(ctx, '#465866', x - 1, y - 1, width + 2, 1)
  }
  for (const dx of [-1, wide.width - 3]) fillRect(ctx, '#0a0f14', wide.x + dx, wide.y - 2, 4, 1)
  fillRect(ctx, '#a4b4be', laptop.x - 1, TOP - 1, laptop.width + 2, 2)
  fillRect(ctx, '#4a5862', laptop.x + 1, TOP - 1, laptop.width - 2, 1)
}

function drawDeskTools(ctx: Ctx): void {
  fillRect(ctx, '#1a242c', X + 24, TOP - 1, 18, 2)
  for (let key = 0; key < 8; key++) fillRect(ctx, '#7a92a2', X + 25 + key * 2, TOP - 1, 1, 1)
  fillRect(ctx, '#d8e0e4', X + 44, TOP - 1, 2, 1)
  fillRect(ctx, '#d8d0b8', X + 66, TOP - 4, 4, 4)
  fillRect(ctx, '#c0583a', X + 66, TOP - 3, 4, 1)
  fillRect(ctx, '#2a343c', X + 77, TOP - 2, 5, 1)
  drawCable(ctx, { x: X + 79, y: 134 }, { x: X + 82, y: 125 }, 0, '#a4b4be')
  drawCable(ctx, { x: X + 82, y: 125 }, { x: DESK_LAMP.x + 2, y: DESK_LAMP.y - 1 }, 0, '#a4b4be')
  fillRect(ctx, '#c0583a', DESK_LAMP.x - 2, DESK_LAMP.y - 1, 5, 2)
  fillRect(ctx, '#ffe0a8', DESK_LAMP.x - 1, DESK_LAMP.y + 1, 3, 1)
}

function drawChair(ctx: Ctx, x: number): void {
  fillEllipse(ctx, x, 158, 9, 2, 'rgba(0,0,0,.45)')
  for (const dx of [-7, -3, 3, 7]) fillRect(ctx, '#0c1218', x + dx, 157, 2, 2)
  fillRect(ctx, '#28343e', x - 7, 156, 15, 1)
  fillRect(ctx, '#3a4a56', x, 149, 1, 7)
  fillRect(ctx, '#0c1218', x - 6, 146, 13, 3)
  fillRect(ctx, '#4a7280', x - 5, 136, 11, 9)
  fillRect(ctx, '#86b0bc', x - 4, 135, 9, 1)
  fillRect(ctx, '#365662', x - 4, 138, 9, 5)
  for (const dx of [-7, 6]) fillRect(ctx, '#18232b', x + dx, 143, 2, 4)
  fillRect(ctx, '#a8443a', x - 5, 137, 3, 9)
  fillRect(ctx, '#7a2c2c', x - 4, 145, 3, 4)
}

function drawRack(ctx: Ctx): void {
  const { x, top, width, floor } = RACK
  const box = { x, top, width, bottom: floor, depth: 0.2 }
  const vanish = vanishingX(x)
  drawFloorShadow(ctx, box, 8)
  drawBox(ctx, box, { front: '#1e2a35', side: '#2c3a47', lid: '#4c5e6c' })
  for (let y = top + 5; y < floor - 4; y += 5) drawLine(ctx, recede({ x, y }, 0.05, vanish), recede({ x, y }, 0.15, vanish), '#141d26')
  fillRect(ctx, '#0a0f14', x + 2, top + 2, width - 5, floor - top - 5)
  for (let unit = 0; unit < 8; unit++) {
    fillRect(ctx, unit % 3 === 1 ? '#2c3a48' : '#202b36', x + 2, top + 3 + unit * 4, width - 5, 3)
    fillRect(ctx, '#4a5c6a', x + 2, top + 3 + unit * 4, width - 5, 1)
  }
}
