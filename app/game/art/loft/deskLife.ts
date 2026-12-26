import { addGlow, fillRect, noise } from '../../pixel'
import { DESK_LAMP, SCREENS, TOWER } from './desk'
import { DESK, NOOK, RACK } from './layout'
import { drawLightCone } from './props'

type Ctx = CanvasRenderingContext2D

const CODE = ['#e88a5a', '#7ad0e0', '#d8d0b8', '#8ad09a', '#c08ad0']

export function drawCampLife(ctx: Ctx, clock: number): void {
  drawScreens(ctx, clock)
  drawMachines(ctx, clock)
  drawSteam(ctx, DESK.x + 67, DESK.top - 6, clock)
  drawLightCone(ctx, DESK_LAMP.x, DESK_LAMP.y + 2, DESK.top - 2, 2, 7, '255,180,110', 0.16)
  addGlow(ctx, 'rgba(255,176,96,.4)', NOOK.lamp.x, NOOK.lamp.y + 2, 26, 0.7)
}

function drawCode(ctx: Ctx, x: number, y: number, width: number, height: number, seed: number): void {
  for (let row = 0; row < height; row += 2) {
    const line = seed + row / 2
    const indent = Math.floor(noise(line) * 3)
    const first = 1 + Math.floor(noise(line + 7) * (width / 3))
    fillRect(ctx, CODE[Math.floor(noise(line + 3) * CODE.length)] ?? '#d8d0b8', x + indent, y + row, first, 1)
    fillRect(ctx, '#5a7a92', x + indent + first + 1, y + row, Math.max(0, Math.floor(noise(line + 11) * (width - indent - first - 2))), 1)
  }
}

function drawScreens(ctx: Ctx, clock: number): void {
  const { wide, tall, laptop } = SCREENS
  addGlow(ctx, 'rgba(70,130,255,.45)', wide.x + wide.width / 2, wide.y + 4, 34, 0.7)
  addGlow(ctx, 'rgba(190,80,220,.3)', tall.x + 4, tall.y + 6, 20, 0.7)
  for (const { x, y, width, height } of [wide, tall, laptop]) fillRect(ctx, '#0c1626', x, y, width, height)
  fillRect(ctx, '#142338', wide.x, wide.y, 6, wide.height)
  for (let file = 0; file < 5; file++) fillRect(ctx, file === 2 ? '#e88a5a' : '#40607a', wide.x + 1, wide.y + 1 + file * 2, 3 + (file % 2), 1)
  drawCode(ctx, wide.x + 8, wide.y + 1, 14, wide.height - 1, Math.floor(clock * 0.8))
  fillRect(ctx, '#1c3048', wide.x + 23, wide.y, 1, wide.height)
  drawCode(ctx, wide.x + 25, wide.y + 1, 8, wide.height - 1, Math.floor(clock * 0.3) + 60)
  drawCode(ctx, tall.x + 1, tall.y + 1, 7, tall.height - 1, Math.floor(clock * 3) + 200)
  drawCode(ctx, laptop.x + 1, laptop.y + 1, 7, 4, 400)
  if (clock % 1 < 0.5) fillRect(ctx, '#d8f0ff', laptop.x + 1, laptop.y + 5, 1, 1)
  ctx.globalCompositeOperation = 'lighter'
  fillRect(ctx, 'rgba(80,140,220,.16)', wide.x - 4, DESK.top - 2, wide.width + 12, 4)
  ctx.globalCompositeOperation = 'source-over'
}

function drawMachines(ctx: Ctx, clock: number): void {
  for (const dy of [3, 7]) {
    const { x, y } = TOWER
    for (let blade = 0; blade < 3; blade++) {
      const turn = clock * 11 + blade * 2.1
      fillRect(ctx, '#7ae0e8', x + 4 + Math.cos(turn) * 1.5, y + dy + Math.sin(turn) * 1.5, 1, 1)
    }
    addGlow(ctx, 'rgba(60,200,220,.5)', x + 4, y + dy, 6, 0.6)
  }
  for (let unit = 0; unit < 8; unit++) {
    for (let i = 0; i < 4; i++) {
      const on = noise(Math.floor(clock * (2 + (unit % 3) * 2)) + unit * 17 + i * 5) > 0.45
      if (on) fillRect(ctx, i === 3 ? '#e8a050' : '#5ad8c0', RACK.x + 4 + i * 2, RACK.top + 5 + unit * 4, 1, 1)
    }
  }
}

function drawSteam(ctx: Ctx, x: number, y: number, clock: number): void {
  for (let i = 0; i < 4; i++) {
    const rise = (clock * 0.4 + i / 4) % 1
    fillRect(ctx, `rgba(210,225,235,${(0.35 * (1 - rise)).toFixed(2)})`, x + Math.sin(rise * 6 + i) * 1.5, y - rise * 9, 1, 2)
  }
}
