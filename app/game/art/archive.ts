import { ROWS, TILE, VIEW_WIDTH } from '../constants'
import { ARCHIVE } from '../level'
import { addGlow, fillRect, noise, seededRandom } from '../pixel'

type Ctx = CanvasRenderingContext2D

interface Screen {
  x: number
  y: number
}

const FLOOR = (ROWS - 2) * TILE
const LEFT = (ARCHIVE.left + 1) * TILE
const RIGHT = ARCHIVE.right * TILE
const TOP = 2 * TILE
const BAY = 58
const SHELF_GAP = 24
const BOXES = ['#8a6a44', '#a08050', '#6a5a4a', '#4a5a7a', '#7a4a4a']
const BEIGE = { body: '#a89c84', dark: '#6a6252', screen: '#10201a' }
const SCREENS: Screen[] = [{ x: LEFT + 130, y: FLOOR }, { x: LEFT + 214, y: FLOOR }, { x: LEFT + 372, y: FLOOR }, { x: LEFT + 482, y: FLOOR }]
export const ARCHIVE_LAMPS = [LEFT + 60, LEFT + 220, LEFT + 380, LEFT + 500]

export function drawArchive(ctx: Ctx): void {
  const random = seededRandom(404)
  fillRect(ctx, '#1e1c24', LEFT, TOP, RIGHT - LEFT, FLOOR - TOP)
  for (let y = TOP; y < FLOOR; y += 8) fillRect(ctx, '#18161e', LEFT + ((y / 8) % 2) * 10, y, RIGHT - LEFT - 10, 1)
  for (let x = LEFT + 74; x + BAY < RIGHT; x += BAY + 10) drawShelves(ctx, x, random)
  for (const lamp of ARCHIVE_LAMPS) {
    fillRect(ctx, '#4a4a54', lamp, TOP, 1, 10)
    fillRect(ctx, '#6a6a74', lamp - 5, TOP + 10, 11, 3)
    fillRect(ctx, '#ffe0a0', lamp - 3, TOP + 13, 7, 1)
  }
  for (const screen of SCREENS) drawOldMachine(ctx, screen)
}

function drawShelves(ctx: Ctx, x: number, random: () => number): void {
  for (const post of [x, x + BAY - 2]) fillRect(ctx, '#3a3844', post, TOP + 18, 2, FLOOR - TOP - 18)
  for (let y = FLOOR - 4; y > TOP + 30; y -= SHELF_GAP) {
    fillRect(ctx, '#4a4654', x, y, BAY, 2)
    let boxX = x + 3
    while (boxX < x + BAY - 14) {
      const width = 8 + Math.floor(random() * 9)
      const height = 7 + Math.floor(random() * 11)
      if (random() > 0.22) {
        const color = BOXES[Math.floor(random() * BOXES.length)] ?? '#8a6a44'
        fillRect(ctx, color, boxX, y - height, width, height)
        fillRect(ctx, '#3a3028', boxX, y - 1, width, 1)
        fillRect(ctx, '#d8d0b8', boxX + 2, y - height + 2, Math.min(5, width - 4), 2)
      }
      boxX += width + 1 + Math.floor(random() * 3)
    }
  }
}

function drawOldMachine(ctx: Ctx, { x, y }: Screen): void {
  fillRect(ctx, BEIGE.dark, x - 11, y - 8, 22, 8)
  fillRect(ctx, BEIGE.body, x - 11, y - 8, 22, 2)
  fillRect(ctx, BEIGE.body, x - 9, y - 24, 18, 15)
  fillRect(ctx, BEIGE.screen, x - 7, y - 22, 14, 10)
}

export function drawArchiveLife(ctx: Ctx, clock: number, viewX: number): void {
  if (viewX + VIEW_WIDTH < LEFT || viewX > RIGHT) return
  SCREENS.forEach((screen, i) => {
    if (noise(Math.floor(clock * 6) + i * 40) > 0.92) return
    for (let row = 0; row < 3; row++) fillRect(ctx, '#ffb040', screen.x - 5, screen.y - 20 + row * 3, 2 + Math.floor(noise(row + i * 7 + Math.floor(clock * 0.7)) * 8), 1)
    addGlow(ctx, 'rgba(255,170,60,.35)', screen.x, screen.y - 17, 16, 0.6)
  })
  for (let i = 0; i < 26; i++) {
    const drift = (clock * 0.02 + noise(i)) % 1
    ctx.globalAlpha = 0.35
    fillRect(ctx, '#d8c8a0', LEFT + drift * (RIGHT - LEFT), TOP + noise(i + 60) * (FLOOR - TOP) + Math.sin(clock * 0.5 + i) * 4, 1, 1)
  }
  ctx.globalAlpha = 1
}
