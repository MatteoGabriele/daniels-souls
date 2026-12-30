import {
  addGlow,
  drawSprite,
  fillRect,
  type Palette,
  recolor,
  type SpriteRows,
} from '#engine/pixel'
import type { Enemy } from '../entities'

type Ctx = CanvasRenderingContext2D

const BODY: SpriteRows = [
  '...mmmmmm...',
  '..mMMMMMMm..',
  '.mMMkkkkMMm.',
  '.mMkkeekkMm.',
  '.mMkkeekkMm.',
  '..mMkkkkMm..',
  '...mmmmmm...',
]

const AWAKE: Palette = { m: '#5a6474', M: '#a8b4c4', k: '#101218', e: '#5af0ff' }
const ASLEEP: Palette = { ...AWAKE, m: '#3e4652', M: '#6a7484', e: '#2a4a54' }
const ANGRY: Palette = { ...AWAKE, e: '#ff3030' }
const SPENT: Palette = { ...AWAKE, e: '#ffd84a' }
const FLASH = recolor(AWAKE, '#ffffff')
const OUTLINE = recolor(AWAKE, '#0a0a10')
const HEIGHT = 10

function paletteOf(enemy: Enemy): Palette {
  if (enemy.flash > 0) {
    return FLASH
  }

  if (enemy.state === 'dormant') {
    return ASLEEP
  }

  if (enemy.state === 'windup' || enemy.state === 'charge') {
    return ANGRY
  }

  return enemy.state === 'recover' ? SPENT : AWAKE
}

export function drawScraper(ctx: Ctx, enemy: Enemy): void {
  const isShaking = Boolean(enemy.state === 'windup' && Math.floor(enemy.animTime * 30) % 2)
  const shake = isShaking ? 1 : 0
  const left = Math.round(enemy.x - 6 + shake)
  const top = Math.round(enemy.y - HEIGHT + 1)

  for (const [dx, dy] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ] as const) {
    drawSprite(ctx, BODY, OUTLINE, left + dx, top + dy)
  }

  drawSprite(ctx, BODY, paletteOf(enemy), left, top)
  drawRotors(ctx, enemy, left, top)
  drawClaws(ctx, enemy, left, top + BODY.length)

  if (enemy.state === 'charge') {
    drawSpeedLines(ctx, enemy)
  }
}

function drawRotors(ctx: Ctx, enemy: Enemy, left: number, top: number): void {
  const isWide = enemy.state !== 'dormant' && Math.floor(enemy.animTime * 26) % 2 === 1
  const wide = isWide ? 4 : 2

  const rotors = [left + 1, left + 10]

  for (const x of rotors) {
    fillRect(ctx, '#5a6474', x, top - 2, 1, 3)
    fillRect(ctx, '#c8d4e0', x - wide, top - 3, wide * 2 + 1, 1)
  }
}

function drawClaws(ctx: Ctx, enemy: Enemy, left: number, y: number): void {
  const spread = enemy.state === 'charge' ? 2 : 0

  for (const [x, side] of [
    [left + 3, -1],
    [left + 8, 1],
  ] as const) {
    fillRect(ctx, '#a8b4c4', x + side * spread, y, 1, 2)
    fillRect(ctx, '#e8f0f8', x + side * (spread - 1), y + 2, 1, 1)
  }
}

function drawSpeedLines(ctx: Ctx, enemy: Enemy): void {
  const length = Math.max(1, Math.hypot(enemy.vx, enemy.vy))

  for (let i = 1; i <= 4; i++) {
    ctx.globalAlpha = 0.6 - i * 0.12

    fillRect(
      ctx,
      '#e6edf5',
      enemy.x - (enemy.vx / length) * i * 5 - 1,
      enemy.y - 5 - (enemy.vy / length) * i * 5,
      3,
      1,
    )
  }

  ctx.globalAlpha = 1
}

export function scraperEyeGlow(ctx: Ctx, enemy: Enemy): void {
  addGlow(ctx, 'rgba(255,40,40,.7)', enemy.x, enemy.y - 5, 10)
}
