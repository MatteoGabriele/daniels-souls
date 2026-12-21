import type { Enemy, NoteShot } from '../entities'
import { addGlow, drawSprite, fillEllipse, recolor, type Palette, type SpriteRows } from '../pixel'

type Ctx = CanvasRenderingContext2D

const SAX_BOSS: SpriteRows = [
  '..kk..............',
  '..kkn.............',
  '...nnn............',
  '.....nn...........',
  '......nn..........',
  '....GGGGGg........',
  '...GHGGGGg........',
  '...bbGGbbg........',
  '...EpGGEpg........',
  '...EEGGEEg........',
  '...GHGGGGg........',
  '...GHmmmmg........',
  '...GHGGGGK........',
  '...GHGGGGg........',
  '...KHGGGGK........',
  '...GHGGGGg..HHHHHH',
  '...GHGGGGK..GddddG',
  '...KHGGGGg...GGGg.',
  '...GHGGGGK...GHGg.',
  '...GHGGGGg...GHGg.',
  '...KHGGGGg...GHGg.',
  '...GHGGGGK...GHGg.',
  '...GHGGGGg...GHGg.',
  '...GHGGGGg...GHGg.',
  '...GHGGGGg..GHGg..',
  '...gGHGGGGgGHGGg..',
  '....gGHGGGGGGGg...',
  '.....ggGGGGGgg....',
  '......gggggg......',
]

const SMALL_SAX: SpriteRows = [
  'k....',
  '.n...',
  '.GG..',
  '.GH..',
  '.GH..',
  '.GH.H',
  '.GHGG',
  '..GG.',
]

const NOTE: SpriteRows = ['..#..', '..##.', '..#.#', '..#..', '###..', '##...']

const SAX_COLORS: Palette = {
  k: '#1b1920', n: '#a07a2a', G: '#f2c14e', g: '#b8862a', H: '#fff0a8', K: '#e8e0cc',
  E: '#ffffff', p: '#1a1018', b: '#5a3a10', m: '#5a1a10', d: '#5a3a10',
}
const SAX_WARNING_COLORS: Palette = { ...SAX_COLORS, p: '#ff3030', m: '#1a0808' }
const SAX_FLASH_COLORS = recolor(SAX_COLORS, '#ffffff')
const NOTE_COLORS: Palette = { '#': '#ffe27a' }

const BOSS_SCALE = 2
const BOSS_WIDTH = (SAX_BOSS[0]?.length ?? 0) * BOSS_SCALE
const BOSS_HEIGHT = SAX_BOSS.length * BOSS_SCALE

export function drawSaxBoss(ctx: Ctx, enemy: Enemy, warning: boolean): void {
  const moving = Math.abs(enemy.vx) > 1 && enemy.onGround
  const bob = moving && Math.floor(enemy.animTime * 8) % 2 ? -2 : 0
  const squat = warning ? 2 : 0
  if (enemy.onGround) fillEllipse(ctx, enemy.x, enemy.y, 18, 3, 'rgba(0,0,0,.35)')
  const palette = enemy.flash > 0 ? SAX_FLASH_COLORS : warning ? SAX_WARNING_COLORS : SAX_COLORS
  drawSprite(ctx, SAX_BOSS, palette, enemy.x - BOSS_WIDTH / 2, enemy.y - BOSS_HEIGHT + bob + squat, enemy.facing > 0, BOSS_SCALE)
}

export function drawSaxWarningGlow(ctx: Ctx, enemy: Enemy): void {
  const eyeX = enemy.x + (enemy.facing > 0 ? 6 : -6)
  addGlow(ctx, 'rgba(255,40,40,.7)', eyeX, enemy.y - 40, 16)
}

export function drawNoteShot(ctx: Ctx, note: NoteShot): void {
  addGlow(ctx, 'rgba(255,120,200,.45)', note.x, note.y - 3, 6)
  drawSprite(ctx, NOTE, NOTE_COLORS, note.x - 2, note.y - 6)
}

export function drawWornSax(ctx: Ctx, x: number, y: number, facing: number): void {
  drawSprite(ctx, SMALL_SAX, SAX_COLORS, x - facing * 7 - 2, y - 21, facing < 0)
}

export function drawDroppedSax(ctx: Ctx, x: number, y: number, clock: number): void {
  const bob = Math.round(Math.sin(clock * 3) * 1.5)
  addGlow(ctx, 'rgba(255,210,90,.55)', x, y - 6, 14)
  fillEllipse(ctx, x, y, 4, 1, 'rgba(0,0,0,.35)')
  drawSprite(ctx, SMALL_SAX, SAX_COLORS, x - 2, y - 11 + bob)
}
