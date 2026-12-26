import { fillEllipse, fillRect, mixColor, noise } from '../../pixel'
import { AIR_FANS, COLUMN_WIDTH, COLUMNS, EYE_Y, INTAKE, MAIN_FAN, ROOM } from './layout'
import { BAYS, depthBetween, drawBox, drawFloorShadow, drawLine, fillShape, recede, vanishingX, type Spot } from './perspective'
import { COPPER, drawFlange, drawGrate, drawPipe, IRON, PETROL, STEEL } from './props'

type Ctx = CanvasRenderingContext2D

const { left: LEFT, right: RIGHT, top: TOP, back: BACK, front: FRONT, ceiling: CEILING } = ROOM
const WIDTH = RIGHT - LEFT
const ROOM_DEPTH = depthBetween(FRONT, BACK)
const PANEL = { width: 46, height: 27 }
const PAINT_TOP = 116
const SHADOW = '#070c16'
const FLOOR_ROWS = [139, 142, 146, 151, 158, 166]
const TILE_STEP = 34
const JOIST_STEP = 38
const PIER_FRONT = 146

export function drawShell(ctx: Ctx): void {
  drawBackWall(ctx)
  drawStains(ctx)
  drawIntake(ctx)
  drawFloor(ctx)
  drawCeilingPlane(ctx)
  drawSideWalls(ctx)
  drawBackPipes(ctx)
  drawAirUnit(ctx)
  drawEndWall(ctx)
  for (const x of COLUMNS) drawPier(ctx, x)
}

function wallTone(y: number): string {
  if (y >= PAINT_TOP) return mixColor('#6e4c42', '#3a282c', Math.floor(((y - PAINT_TOP) / (BACK - PAINT_TOP)) * 5) / 5)
  const shade = Math.floor(((y - CEILING) / (PAINT_TOP - CEILING)) * 6) / 6
  return mixColor('#3b4959', '#74879a', Math.min(1, shade * 1.3))
}

function drawBackWall(ctx: Ctx): void {
  for (let y = CEILING; y < BACK; y++) fillRect(ctx, wallTone(y), LEFT, y, WIDTH, 1)
  for (let x = LEFT + 14, col = 0; x < RIGHT; x += PANEL.width, col++) {
    for (let y = CEILING + 5, row = 0; y < PAINT_TOP; y += PANEL.height, row++) {
      const height = Math.min(PANEL.height, PAINT_TOP - y)
      const tone = noise(col * 7 + row * 31)
      fillRect(ctx, tone > 0.5 ? `rgba(190,214,232,${((tone - 0.5) * 0.16).toFixed(3)})` : `rgba(12,20,32,${((0.5 - tone) * 0.3).toFixed(3)})`, x, y, PANEL.width, height)
      fillRect(ctx, 'rgba(206,226,240,.2)', x + 1, y + 1, PANEL.width - 2, 1)
      fillRect(ctx, '#323e4c', x, y, PANEL.width, 1)
      if (height > 18) for (const dx of [9, 36]) drawTieHole(ctx, x + dx, y + 13)
    }
    fillRect(ctx, '#323e4c', x, CEILING, 1, PAINT_TOP - CEILING)
    fillRect(ctx, 'rgba(206,226,240,.14)', x + 1, CEILING, 1, PAINT_TOP - CEILING)
  }
  fillRect(ctx, '#a8806a', LEFT, PAINT_TOP, WIDTH, 1)
  fillRect(ctx, '#241a20', LEFT, BACK - 5, WIDTH, 5)
  fillRect(ctx, '#5c4038', LEFT, BACK - 5, WIDTH, 1)
  for (let i = 0; i < 90; i++) fillRect(ctx, noise(i + 3) > 0.6 ? '#6a7c8c' : '#2e2024', LEFT + noise(i + 77) * WIDTH, PAINT_TOP + 1 + noise(i + 11) * 14, 1 + noise(i) * 4, 1)
}

function drawTieHole(ctx: Ctx, x: number, y: number): void {
  fillRect(ctx, '#222c38', x, y, 2, 2)
  fillRect(ctx, 'rgba(206,226,240,.3)', x, y + 2, 2, 1)
}

function drawStains(ctx: Ctx): void {
  for (let i = 0; i < 34; i++) {
    const x = LEFT + noise(i + 400) * WIDTH
    const length = 16 + noise(i + 30) * 44
    const color = i % 4 ? '14,24,36' : '120,62,34'
    for (let y = 0; y < length; y++) {
      const width = y < length * 0.4 ? 3 : y < length * 0.75 ? 2 : 1
      fillRect(ctx, `rgba(${color},${(0.24 * (1 - y / length)).toFixed(3)})`, x + Math.round(Math.sin(y * 0.2 + i)), 80 + y, width, 1)
    }
  }
  for (let y = 0; y < 14; y++) fillRect(ctx, `rgba(6,10,20,${(0.5 * (1 - y / 14)).toFixed(3)})`, LEFT, CEILING + y, WIDTH, 1)
  for (let y = 0; y < 10; y++) fillRect(ctx, `rgba(6,10,20,${(0.4 * (1 - y / 10)).toFixed(3)})`, LEFT, BACK - 1 - y, WIDTH, 1)
}

function drawIntake(ctx: Ctx): void {
  const { x, y, width, height } = INTAKE
  const vanish = vanishingX(x)
  const ring = (depth: number): Spot[] => [{ x, y }, { x: x + width, y }, { x: x + width, y: y + height }, { x, y: y + height }].map((corner) => recede(corner, depth, vanish))
  fillRect(ctx, '#1a2430', x - 4, y - 4, width + 8, height + 8)
  fillRect(ctx, '#7d92a4', x - 4, y - 4, width + 8, 1)
  fillRect(ctx, '#4c5e6e', x - 3, y - 3, width + 6, height + 6)
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, width, height)
  ctx.clip()
  for (let i = 0; i < 6; i++) {
    fillShape(ctx, ring(i * 0.05), mixColor('#46596b', '#101a26', i / 5), mixColor('#6a8194', '#182636', i / 5))
    fillShape(ctx, ring(i * 0.05 + 0.012), mixColor('#26343f', '#0a121c', i / 5), mixColor('#40546a', '#0e1826', i / 5))
  }
  fillShape(ctx, ring(0.32), '#0e3048', '#2a6a88')
  ctx.restore()
  for (let bar = 0; bar <= 5; bar++) {
    fillRect(ctx, '#0a1018', x + 1 + bar * 8, y, 1, height)
    fillRect(ctx, '#6c8294', x + bar * 8, y, 1, height)
  }
  for (const dy of [10, 31]) fillRect(ctx, '#54687a', x, y + dy, width, 1)
}

function drawFloor(ctx: Ctx): void {
  for (let y = BACK; y < FRONT; y++) {
    const share = Math.floor(((y - BACK) / (FRONT - BACK)) * 8) / 7
    fillRect(ctx, mixColor('#222d3a', '#66788a', share), LEFT, y, WIDTH, 1)
  }
  for (const { left, right } of BAYS) drawTiles(ctx, left, right)
  FLOOR_ROWS.forEach((y, i) => {
    fillRect(ctx, 'rgba(6,10,20,.75)', LEFT, y, WIDTH, 1)
    if (i > 1) fillRect(ctx, 'rgba(190,214,232,.13)', LEFT, y + 1, WIDTH, 1)
  })
  for (let y = 0; y < 5; y++) fillRect(ctx, `rgba(4,8,16,${(0.55 * (1 - y / 5)).toFixed(3)})`, LEFT, BACK + y, WIDTH, 1)
}

function drawTiles(ctx: Ctx, left: number, right: number): void {
  const vanish = (left + right) / 2
  const reach = Math.ceil((right - left) / 2 / (1 - ROOM_DEPTH) / TILE_STEP)
  ctx.save()
  ctx.beginPath()
  ctx.rect(Math.round(left), BACK, Math.round(right - left), FRONT - BACK)
  ctx.clip()
  for (let i = -reach; i <= reach; i++) {
    const at = (offset: number, y: number) => vanish + ((i * TILE_STEP + offset) * (y - EYE_Y)) / (FRONT - EYE_Y)
    for (let row = 0; row < FLOOR_ROWS.length; row++) {
      const top = FLOOR_ROWS[row] ?? BACK
      const bottom = FLOOR_ROWS[row + 1] ?? FRONT
      const tone = noise(i * 13 + row * 57 + left)
      if (tone > 0.3 && tone < 0.7) continue
      fillShape(ctx, [{ x: at(0, top), y: top }, { x: at(TILE_STEP, top), y: top }, { x: at(TILE_STEP, bottom), y: bottom }, { x: at(0, bottom), y: bottom }], tone > 0.5 ? 'rgba(180,206,226,.08)' : 'rgba(8,14,26,.18)')
    }
    drawLine(ctx, { x: at(0, BACK), y: BACK }, { x: at(0, FRONT), y: FRONT }, 'rgba(6,10,20,.75)')
  }
  ctx.restore()
}

function drawCeilingPlane(ctx: Ctx): void {
  for (let y = TOP; y < CEILING; y++) fillRect(ctx, mixColor('#27323f', '#141b26', Math.floor(((y - TOP) / (CEILING - TOP)) * 5) / 5), LEFT, y, WIDTH, 1)
  for (const { left, right } of BAYS) {
    const vanish = (left + right) / 2
    const reach = Math.ceil((right - left) / 2 / (1 - ROOM_DEPTH) / JOIST_STEP)
    ctx.save()
    ctx.beginPath()
    ctx.rect(Math.round(left), TOP, Math.round(right - left), CEILING - TOP + 6)
    ctx.clip()
    for (let i = -reach; i <= reach; i++) drawJoist(ctx, vanish + i * JOIST_STEP - 4, vanish)
    ctx.restore()
  }
}

function drawJoist(ctx: Ctx, x: number, vanish: number): void {
  const corner = (dx: number, dy: number, depth: number) => recede({ x: x + dx, y: TOP + dy }, depth, vanish)
  const face = x + 4 > vanish ? 0 : 8
  fillShape(ctx, [corner(face, 0, 0), corner(face, 0, ROOM_DEPTH), corner(face, 7, ROOM_DEPTH), corner(face, 7, 0)], '#3c4b5b', '#4e6072')
  fillShape(ctx, [corner(0, 7, 0), corner(0, 7, ROOM_DEPTH), corner(8, 7, ROOM_DEPTH), corner(8, 7, 0)], '#1a232f')
  drawLine(ctx, corner(face, 7, 0), corner(face, 7, ROOM_DEPTH), '#6d8396')
}

function drawSideWalls(ctx: Ctx): void {
  for (const x of [LEFT, RIGHT]) {
    const vanish = vanishingX(x === LEFT ? x : x - 1)
    const at = (y: number, depth: number) => recede({ x, y }, depth, vanish)
    const paint = EYE_Y + (PAINT_TOP - EYE_Y) / (1 - ROOM_DEPTH)
    fillShape(ctx, [at(TOP, 0), at(TOP, ROOM_DEPTH), at(FRONT, ROOM_DEPTH), at(FRONT, 0)], '#2c3846', '#53667a')
    fillShape(ctx, [at(paint, 0), at(paint, ROOM_DEPTH), at(FRONT, ROOM_DEPTH), at(FRONT, 0)], '#5a3e38', '#2c1f24')
    drawLine(ctx, at(paint, 0), at(paint, ROOM_DEPTH), '#94705c')
    for (const y of [62, 98]) drawLine(ctx, at(y, 0), at(y, ROOM_DEPTH), '#22303d')
    for (const depth of [0.14, 0.29]) drawLine(ctx, at(TOP, depth), at(FRONT, depth), '#22303d')
    drawLine(ctx, at(TOP, ROOM_DEPTH), at(FRONT, ROOM_DEPTH), SHADOW)
  }
}

function drawBackPipes(ctx: Ctx): void {
  for (const { left, right } of BAYS) {
    const from = left + 4
    const length = right - left - 8
    fillRect(ctx, 'rgba(6,10,20,.4)', from, 72, length, 11)
    drawPipe(ctx, from, 68, length, 5, COPPER)
    drawPipe(ctx, from, 75, length, 3, PETROL)
  }
  for (let x = LEFT + 44; x < RIGHT; x += 92) {
    drawFlange(ctx, x, 68, 5, COPPER)
    fillRect(ctx, '#131b25', x + 40, 65, 4, 16)
    fillRect(ctx, '#4e6072', x + 40, 65, 1, 16)
  }
}

function drawPier(ctx: Ctx, x: number): void {
  const right = x + COLUMN_WIDTH
  const depth = depthBetween(PIER_FRONT, BACK)
  const top = EYE_Y - (EYE_Y - TOP) * ((PIER_FRONT - EYE_Y) / (FRONT - EYE_Y))
  for (const [edge, vanish, tone] of [[x, vanishingX(x), '#2c3947'], [right, vanishingX(right), '#3d4d5d']] as const) {
    const at = (y: number, reach: number) => recede({ x: edge, y }, reach, vanish)
    fillShape(ctx, [at(PIER_FRONT + 2, 0), at(PIER_FRONT + 2, depth * 1.3), at(top, depth * 1.3), at(top, 0)], 'rgba(5,9,18,.35)')
    fillShape(ctx, [at(top, 0), at(top, depth), at(PIER_FRONT, depth), at(PIER_FRONT, 0)], mixColor(tone, SHADOW, 0.3), tone)
    const paint = EYE_Y + (PAINT_TOP - EYE_Y) / (1 - depth)
    fillShape(ctx, [at(paint, 0), at(paint, depth), at(PIER_FRONT, depth), at(PIER_FRONT, 0)], '#4a342f', '#281c21')
    drawLine(ctx, at(paint, 0), at(paint, depth), '#7e5e4e')
  }
  for (let dx = 0; dx < COLUMN_WIDTH; dx++) fillRect(ctx, mixColor('#a2b5c4', '#5c6d7d', Math.floor((dx / COLUMN_WIDTH) * 5) / 4), x + dx, top, 1, PIER_FRONT - top)
  for (let y = top + 12; y < 118; y += 25) {
    fillRect(ctx, 'rgba(16,26,38,.55)', x, y, COLUMN_WIDTH, 1)
    fillRect(ctx, 'rgba(230,242,250,.25)', x, y + 1, COLUMN_WIDTH, 1)
  }
  for (let y = 122; y < 138; y++) for (let dx = 0; dx < COLUMN_WIDTH; dx++) fillRect(ctx, Math.floor((dx + y) / 5) % 2 ? '#1c232c' : '#a8863a', x + dx, y, 1, 1)
  for (const y of [121, 138]) fillRect(ctx, '#2a3540', x, y, COLUMN_WIDTH, 1)
  fillRect(ctx, '#cddbe5', x, top, 1, PIER_FRONT - top)
  drawFloorShadow(ctx, { x, width: COLUMN_WIDTH, bottom: PIER_FRONT, depth: 0 }, 9)
  fillRect(ctx, '#39475a', x - 1, PIER_FRONT - 3, COLUMN_WIDTH + 2, 4)
  fillRect(ctx, '#7f93a5', x - 1, PIER_FRONT - 3, COLUMN_WIDTH + 2, 1)
}

function drawFanHole(ctx: Ctx, { x, y, radius }: { x: number; y: number; radius: number }): void {
  const lean = Math.sign(vanishingX(x) - x) * 2
  fillEllipse(ctx, x + 2, y + 3, radius + 6, radius + 6, 'rgba(5,9,18,.45)')
  fillEllipse(ctx, x, y, radius + 6, radius + 6, '#24303c')
  fillEllipse(ctx, x, y, radius + 5, radius + 5, '#a4b9c8')
  fillEllipse(ctx, x + 1, y + 1, radius + 4, radius + 4, '#5d7182')
  fillEllipse(ctx, x, y, radius + 2, radius + 2, '#2a3744')
  fillEllipse(ctx, x + lean, y, radius, radius, '#0b121b')
  for (let bolt = 0; bolt < 10; bolt++) {
    const [dx, dy] = [Math.cos(bolt * 0.628 + 0.3) * (radius + 4), Math.sin(bolt * 0.628 + 0.3) * (radius + 4)]
    fillRect(ctx, '#d0e0ea', x + dx, y + dy, 1, 1)
    fillRect(ctx, '#24303c', x + dx, y + dy + 1, 1, 1)
  }
}

function drawAirUnit(ctx: Ctx): void {
  const [fan, small] = AIR_FANS
  if (!fan || !small) return
  const left = fan.x - 34
  const box = { x: left, top: 73, width: 62, bottom: 149, depth: depthBetween(149, BACK) }
  drawFloorShadow(ctx, box, 10)
  drawBox(ctx, { x: fan.x - 15, top: 56, width: 26, bottom: 75, depth: 0.2 }, { front: '#6f8496', side: '#3c4b59', lid: '#93a9ba' })
  drawBox(ctx, box, { front: '#6b8092', side: '#334250', lid: '#9db2c2' })
  fillRect(ctx, '#3a4a58', left, 126, 62, 1)
  fillRect(ctx, 'rgba(230,242,250,.3)', left, 127, 62, 1)
  fillRect(ctx, '#1b242e', left + 1, 146, 60, 3)
  for (const dy of [76, 129, 143]) for (const dx of [2, 58]) fillRect(ctx, '#c4d6e2', left + dx, dy, 1, 1)
  drawFanHole(ctx, fan)
  drawGrate(ctx, left + 6, 130, 24, 12)
  fillRect(ctx, '#8a6a24', left + 38, 131, 11, 8)
  fillRect(ctx, '#d8aa48', left + 38, 131, 10, 7)
  fillRect(ctx, '#1a222a', left + 42, 132, 1, 5)
  drawPipe(ctx, left + 62, 122, 24, 6, IRON)
  drawFlange(ctx, left + 74, 122, 6, IRON)
  drawFanHole(ctx, small)
}

function drawEndWall(ctx: Ctx): void {
  const { x, y, radius } = MAIN_FAN
  const half = radius + 11
  fillRect(ctx, 'rgba(5,9,18,.45)', x - half + 3, y - half + 5, half * 2 + 2, half * 2)
  drawBox(ctx, { x: x - half, top: y - half + 2, width: half * 2, bottom: y + half - 2, depth: 0.05 }, { front: '#71869a', side: '#334250', lid: '#aabfce' })
  for (const dx of [-half + 3, half - 5]) for (const dy of [-half + 5, half - 7]) {
    fillRect(ctx, '#d0e0ea', x + dx, y + dy, 2, 1)
    fillRect(ctx, '#2a3744', x + dx, y + dy + 1, 2, 1)
  }
  drawFanHole(ctx, MAIN_FAN)
}

export function drawDuctwork(ctx: Ctx, y: number, height: number): void {
  for (let row = 0; row < 7; row++) fillRect(ctx, `rgba(5,9,18,${(0.5 - row * 0.06).toFixed(2)})`, LEFT, y + height + row, WIDTH, 1)
  for (let x = LEFT + 30; x < RIGHT; x += 59) for (const dx of [0, 3]) fillRect(ctx, dx ? '#0d141d' : '#5a6d7e', x + dx, TOP + 4, 1, y - TOP - 3)
  drawPipe(ctx, LEFT, y, WIDTH, height, STEEL)
  for (let x = LEFT + 6; x < RIGHT; x += 10) drawRib(ctx, x, y, height, 'rgba(8,16,28,.3)', 'rgba(214,232,244,.14)')
  for (let x = LEFT + 60; x < RIGHT; x += 118) {
    for (const dx of [0, 1, 2, 3]) drawRib(ctx, x + dx, y - 1, height + 2, dx === 3 ? '#1a2430' : dx === 0 ? '#a9c0d0' : '#5c7082', dx === 3 ? '#0a1018' : '#6b8194')
    fillRect(ctx, '#a9c0d0', x + 57, y + 6, 32, 11)
    drawGrate(ctx, x + 58, y + 7, 30, 9)
  }
}

function drawRib(ctx: Ctx, x: number, y: number, height: number, color: string, light: string): void {
  const bend = Math.max(-5, Math.min(5, (x - vanishingX(x)) * 0.05))
  for (let row = 0; row < height; row++) {
    const bulge = Math.sin(((row + 0.5) / height) * Math.PI) * bend
    fillRect(ctx, color, x + bulge, y + row, 1, 1)
    fillRect(ctx, light, x + bulge + 1, y + row, 1, 1)
  }
}
