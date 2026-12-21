import type { Essence } from '../entities'
import { addGlow, context2d, drawRing, drawSprite, fillRect, type Palette, type SpriteRows } from '../pixel'

type Ctx = CanvasRenderingContext2D

const GOLD = '#f2b632'
const PALE = '#fff6c8'
const SMOKE = ['#f6d878', '#e8b850', '#d09848', '#b8885a']
const ORB: SpriteRows = ['.gg.', 'gwpg', 'gppg', '.gg.']
const ORB_COLORS: Palette = { g: GOLD, p: PALE, w: '#ffffff' }
const PUFFS = 5
const ICON_SIZE = 7
const ICON: SpriteRows = ['..ggg..', '.gwppg.', 'gwpppgg', 'gpppppg', 'gppppgg', '.gppgg.', '..ggg..']

function drawOrb(ctx: Ctx, x: number, y: number, age: number): void {
  for (let k = 0; k < PUFFS; k++) {
    const rise = (age * 0.9 + k / PUFFS) % 1
    const drift = Math.sin(rise * 5 + age * 2 + k) * (0.5 + rise * 2)
    ctx.globalAlpha = (1 - rise) * 0.85
    const size = rise < 0.35 ? 2 : 1
    fillRect(ctx, SMOKE[Math.floor(rise * SMOKE.length)] ?? PALE, x + drift - size / 2, y - 2 - rise * 9, size, size)
  }
  ctx.globalAlpha = 1
  drawSprite(ctx, ORB, ORB_COLORS, x - 2, y - 2)
}

export function drawEssence(ctx: Ctx, essence: Essence): void {
  const bob = essence.onGround ? 2 + Math.sin(essence.age * 3) : 0
  const landing = essence.onGround ? Math.max(0, 1 - essence.age / 0.35) : 0
  const y = essence.y - 4 - bob
  const age = essence.age + essence.x
  if (landing > 0) {
    ctx.globalAlpha = 0.35
    drawRing(ctx, essence.x, essence.y, 3 + landing * 8, '#f2d070')
    ctx.globalAlpha = 1
  }
  if (essence.onGround) fillRect(ctx, 'rgba(0,0,0,.3)', essence.x - 2, essence.y - 1, 5, 1)
  addGlow(ctx, GOLD, essence.x, y - 1, 8, 0.4)
  drawOrb(ctx, essence.x, y, age)
  if (Math.floor(age * 6) % 5 === 0) {
    fillRect(ctx, '#ffffff', essence.x + 2, y - 4, 1, 3)
    fillRect(ctx, '#ffffff', essence.x + 1, y - 3, 3, 1)
  }
}

export function drawSoulIcon(canvas: HTMLCanvasElement): void {
  canvas.width = ICON_SIZE
  canvas.height = ICON_SIZE
  drawSprite(context2d(canvas), ICON, ORB_COLORS, 0, 0)
}
