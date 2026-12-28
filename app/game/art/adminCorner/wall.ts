import { wallPad } from '../../level'
import { fillRect } from '../../pixel'
import { FLOOR, LEFT, TOP, TRAY_BOTTOM, WIDTH } from './layout'

type Ctx = CanvasRenderingContext2D

const PANEL = { left: 71, top: 110, width: 26, ports: 6 }
const PATCHES = [[0, 3, 3], [2, 5, 4]] as const
const BUNDLE_X = 83
const CONDUIT_Y = 117
const CABLE = { dark: '#2c5cb0', light: '#3a7ae0' }
const SHELF = { left: 25, top: 129, width: 36 }
const SHELF_BOOKS = ['#6a4a3c', '#7a3e34', '#8a6a40', '#5a6a50', '#48606a', '#3c5878']

export function drawCornerWall(ctx: Ctx): void {
  fillRect(ctx, '#343844', 0, TOP, WIDTH, FLOOR - TOP)
  for (let x = 6; x < WIDTH; x += 36) {
    fillRect(ctx, '#262a34', x, TOP, 1, FLOOR - TOP)
    fillRect(ctx, '#424755', x + 1, TOP, 1, FLOOR - TOP)
  }
  for (const y of [70, 112]) fillRect(ctx, '#262a34', 0, y, WIDTH, 1)
  fillRect(ctx, '#4a5060', 0, FLOOR - 5, WIDTH, 1)
  fillRect(ctx, '#1e212a', 0, FLOOR - 4, WIDTH, 4)
  drawCables(ctx)
  drawPatchPanel(ctx)
  drawPictures(ctx)
  drawShelf(ctx)
}

function drawFrame(ctx: Ctx, x: number, y: number, height: number, sky: string): void {
  fillRect(ctx, '#6a5138', x, y, 10, height)
  fillRect(ctx, '#8e7050', x, y, 10, 1)
  fillRect(ctx, sky, x + 1, y + 1, 8, height - 2)
}

function drawCables(ctx: Ctx): void {
  fillRect(ctx, '#2a3040', BUNDLE_X - 1, TRAY_BOTTOM, 4, PANEL.top - TRAY_BOTTOM)
  fillRect(ctx, '#4a5468', BUNDLE_X - 1, TRAY_BOTTOM, 1, PANEL.top - TRAY_BOTTOM)
  fillRect(ctx, CABLE.dark, BUNDLE_X, PANEL.top + 11, 2, 12)
  fillRect(ctx, '#4a505c', PANEL.left + PANEL.width, CONDUIT_Y, wallPad.x - LEFT - PANEL.left - PANEL.width + 2, 1)
  fillRect(ctx, '#4a505c', wallPad.x - LEFT + 1, CONDUIT_Y, 1, wallPad.y - CONDUIT_Y)
}

function drawPatchPanel(ctx: Ctx): void {
  const { left, top, width, ports } = PANEL
  fillRect(ctx, '#4e5666', left, top, width, 11)
  fillRect(ctx, '#8a94a8', left, top, width, 1)
  for (const y of [top + 2, top + 6]) for (let i = 0; i < ports; i++) fillRect(ctx, '#10131a', left + 2 + i * 4, y, 2, 2)
  for (const [from, to, sag] of PATCHES) {
    const start = left + 2 + from * 4
    const end = left + 3 + to * 4
    for (let i = 0; i <= 20; i++) fillRect(ctx, CABLE.light, start + ((end - start) * i) / 20, top + 4 + Math.sin((i / 20) * Math.PI) * sag, 1, 1)
  }
}

function drawPictures(ctx: Ctx): void {
  const y = 111
  for (const [x, sky] of [[25, '#6a86a0'], [38, '#9ab8cc'], [51, '#e8a868']] as const) drawFrame(ctx, x, y, 10, sky)
  fillRect(ctx, '#e09040', 28, y + 4, 5, 5)
  for (const x of [28, 31]) fillRect(ctx, '#e09040', x, y + 3, 1, 1)
  for (const x of [29, 31]) fillRect(ctx, '#2a1c10', x, y + 5, 1, 1)
  fillRect(ctx, '#2e6a94', 39, y + 7, 8, 2)
  fillRect(ctx, '#5a4a3a', 39, y + 6, 5, 3)
  fillRect(ctx, '#3e8a50', 39, y + 5, 5, 2)
  fillRect(ctx, '#c86a4a', 52, y + 6, 8, 3)
  fillRect(ctx, '#8a3e30', 55, y + 2, 2, 7)
}

function drawShelf(ctx: Ctx): void {
  const { left, top, width } = SHELF
  fillRect(ctx, '#7e6048', left, top, width, 1)
  fillRect(ctx, '#5a4434', left, top + 1, width, 1)
  for (let i = 0; i < 9; i++) {
    const height = 5 - Number(i % 4 === 3)
    fillRect(ctx, SHELF_BOOKS[i % SHELF_BOOKS.length] ?? '#6a4a3c', left + 1 + i * 2, top - height, 2, height)
    fillRect(ctx, 'rgba(255,255,255,.16)', left + 1 + i * 2, top - height, 1, height)
  }
  fillRect(ctx, CABLE.light, left + 23, top - 4, 6, 4)
  fillRect(ctx, '#1c2840', left + 25, top - 3, 2, 1)
  fillRect(ctx, '#5c6474', left + 31, top - 5, 4, 5)
  fillRect(ctx, '#98a2b4', left + 32, top - 4, 2, 1)
}
