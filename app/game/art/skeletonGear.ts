import { drawSprite, fillEllipse, fillRect, type Palette, type SpriteRows } from '../pixel'

type Ctx = CanvasRenderingContext2D

export interface Point {
  x: number
  y: number
}

const SHIELD = { wood: '#6a4a2a', plank: '#4a3018', rim: '#5a5a62', boss: '#a8a8b0' }
const TRAY = { rim: '#7a7e8a', face: '#c8ccd6', glint: '#ffffff' }
const MARTINI = { glass: '#bfe6ff', drink: '#e8f4b0', olive: '#5a9a30' }
const FLAMINGO = { pink: '#ff7ab8', shade: '#c0407a', light: '#ffc0dc', beak: '#ffb040', tip: '#140c10' }

export const plot = (ctx: Ctx, color: string, x: number, y: number) => fillRect(ctx, color, x, y, 1, 1)

export function drawShield(ctx: Ctx, center: Point): void {
  fillEllipse(ctx, center.x, center.y, 3, 4, SHIELD.rim)
  fillEllipse(ctx, center.x, center.y, 2, 3, SHIELD.wood)
  fillRect(ctx, SHIELD.plank, center.x - 2, center.y, 5, 1)
  fillRect(ctx, SHIELD.boss, center.x, center.y - 1, 1, 2)
}

const MARTINI_ROWS: SpriteRows = ['gdodg', '.gdg.', '..g..', '..g..', '.ggg.']
const MARTINI_COLORS: Palette = { g: MARTINI.glass, d: MARTINI.drink, o: MARTINI.olive }
const MARTINI_WIDTH = MARTINI_ROWS[0]?.length ?? 0

export function drawMartini(ctx: Ctx, x: number, y: number, upsideDown: boolean): void {
  const rows = upsideDown ? [...MARTINI_ROWS].reverse() : MARTINI_ROWS
  drawSprite(ctx, rows, MARTINI_COLORS, x - Math.floor(MARTINI_WIDTH / 2), y - 2)
}

export function drawTray(ctx: Ctx, hand: Point): void {
  fillRect(ctx, TRAY.rim, hand.x - 4, hand.y, 9, 1)
  fillRect(ctx, TRAY.face, hand.x - 3, hand.y - 1, 7, 1)
  plot(ctx, TRAY.glint, hand.x - 2, hand.y - 1)
  drawMartini(ctx, hand.x + 1, hand.y - 4, false)
}

export function drawFlamingoRing(ctx: Ctx, x: number, top: number, facing: number, flash: boolean): void {
  const color = (tone: string) => (flash ? '#ffffff' : tone)
  fillRect(ctx, color(FLAMINGO.pink), x - 5, top + 9, 11, 1)
  fillRect(ctx, color(FLAMINGO.pink), x - 6, top + 10, 13, 2)
  fillRect(ctx, color(FLAMINGO.shade), x - 5, top + 12, 11, 1)
  fillRect(ctx, color(FLAMINGO.light), x - 3, top + 10, 4, 1)
  const neck = x - facing * 6
  fillRect(ctx, color(FLAMINGO.pink), neck, top + 2, 1, 8)
  fillRect(ctx, color(FLAMINGO.pink), facing > 0 ? neck - 2 : neck, top + 1, 3, 2)
  plot(ctx, color(FLAMINGO.tip), neck - facing, top + 1)
  plot(ctx, color(FLAMINGO.beak), neck - facing * 3, top + 2)
  plot(ctx, color(FLAMINGO.tip), neck - facing * 3, top + 3)
}

export function drawPileGear(ctx: Ctx, x: number, floor: number, shield: boolean, flamingo: boolean): void {
  if (flamingo) {
    fillEllipse(ctx, x - 5, floor - 1, 4, 1, FLAMINGO.shade)
    plot(ctx, FLAMINGO.pink, x - 8, floor - 2)
    plot(ctx, FLAMINGO.beak, x - 9, floor - 2)
  }
  if (shield) fillEllipse(ctx, x + 5, floor - 2, 2, 1, SHIELD.wood)
}
