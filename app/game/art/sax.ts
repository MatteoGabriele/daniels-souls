import type { Enemy, Shot } from '../entities'
import { drawBone } from './skeleton'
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

export function drawShot(ctx: Ctx, shot: Shot): void {
  if (shot.kind === 'bone') {
    drawBone(ctx, shot.x, shot.y - 3, Math.floor(shot.time * 12) % 2 === 0)
    return
  }
  addGlow(ctx, 'rgba(255,120,200,.45)', shot.x, shot.y - 3, 6)
  drawSprite(ctx, NOTE, NOTE_COLORS, shot.x - 2, shot.y - 6)
}
