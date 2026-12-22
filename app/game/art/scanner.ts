import { DETECT_TIME, type Disguise } from '../disguise'
import type { Player } from '../entities'
import { addGlow, drawText, fillRect } from '../pixel'
import { line } from './agent'

type Ctx = CanvasRenderingContext2D

const BEAM = '#3aff7a'
const ALARM = '#ff3030'
const STUDENT_HEIGHT = 18

export const scannerTip = (player: Player) => ({ x: Math.round(player.x + player.facing * 9), y: Math.round(player.y - 11) })

export function drawScanner(ctx: Ctx, player: Player, clock: number): void {
  const tip = scannerTip(player)
  const back = tip.x - (player.facing > 0 ? 1 : 2)
  fillRect(ctx, '#140c10', back - 1, tip.y - 1, 5, 5)
  fillRect(ctx, '#3a3f4a', back, tip.y, 3, 3)
  fillRect(ctx, BEAM, back + 1, tip.y + 1, 1, 1)
  fillRect(ctx, Math.floor(clock * 8) % 2 ? ALARM : '#6a1010', player.facing > 0 ? back + 2 : back, tip.y, 1, 1)
}

export function drawScanBeam(ctx: Ctx, player: Player, disguise: Disguise): void {
  const tip = scannerTip(player)
  const detected = disguise.time >= DETECT_TIME
  const color = detected ? ALARM : BEAM
  const sweep = (Math.sin(disguise.time * 9) + 1) / 2
  const y = Math.round(disguise.y - 1 - sweep * (STUDENT_HEIGHT - 1))
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = 0.55
  line(ctx, tip, { x: disguise.x - player.facing * 4, y }, color)
  ctx.globalAlpha = 0.9
  fillRect(ctx, color, disguise.x - 6, y, 12, 1)
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
  addGlow(ctx, detected ? 'rgba(255,48,48,.5)' : 'rgba(58,255,122,.4)', disguise.x, y, 10)
  drawReadout(ctx, disguise, detected)
}

function drawReadout(ctx: Ctx, disguise: Disguise, detected: boolean): void {
  const top = disguise.y - STUDENT_HEIGHT - 14
  if (detected) {
    if (Math.floor(disguise.time * 6) % 2) return
    drawPanel(ctx, disguise.x, top, 'AI 99%', ALARM)
    return
  }
  const percent = Math.min(99, Math.round((disguise.time / DETECT_TIME) * 99))
  drawPanel(ctx, disguise.x, top, `SCAN ${percent}%`, BEAM)
}

function drawPanel(ctx: Ctx, x: number, y: number, text: string, color: string): void {
  const width = text.length * 4 + 3
  const left = Math.round(x - width / 2)
  fillRect(ctx, color, left - 1, y - 1, width + 2, 9)
  fillRect(ctx, '#05080a', left, y, width, 7)
  drawText(ctx, text, left + 2, y + 1, color)
}
