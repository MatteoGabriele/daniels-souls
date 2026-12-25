import type { Player } from '../entities'
import type { Point } from '../level'
import { addGlow, drawText, fillRect } from '../pixel'
import { line } from './agent'

type Ctx = CanvasRenderingContext2D

const BEAM = '#3aff7a'
const ALARM = '#ff3030'
const TARGET_HEIGHT = 18

export interface Verdict {
  text: string
  color: string
  glow: string
}

export interface ScanTarget extends Point {
  time: number
  detectTime: number
  verdict: Verdict
}

export const AI_VERDICT: Verdict = { text: 'AI 99%', color: ALARM, glow: 'rgba(255,48,48,.5)' }
export const HUMAN_VERDICT: Verdict = { text: 'HUMAN 99%', color: '#ffe27a', glow: 'rgba(255,226,122,.5)' }

export const scannerTip = (player: Player) => ({ x: Math.round(player.x + player.facing * 9), y: Math.round(player.y - 11) })

export function drawScanner(ctx: Ctx, player: Player, clock: number): void {
  const tip = scannerTip(player)
  const back = tip.x - (player.facing > 0 ? 1 : 2)
  fillRect(ctx, '#140c10', back - 1, tip.y - 1, 5, 5)
  fillRect(ctx, '#3a3f4a', back, tip.y, 3, 3)
  fillRect(ctx, BEAM, back + 1, tip.y + 1, 1, 1)
  fillRect(ctx, Math.floor(clock * 8) % 2 ? ALARM : '#6a1010', player.facing > 0 ? back + 2 : back, tip.y, 1, 1)
}

export function drawScanBeam(ctx: Ctx, player: Player, target: ScanTarget): void {
  const tip = scannerTip(player)
  const detected = target.time >= target.detectTime
  const color = detected ? target.verdict.color : BEAM
  const sweep = (Math.sin(target.time * 9) + 1) / 2
  const y = Math.round(target.y - 1 - sweep * (TARGET_HEIGHT - 1))
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = 0.55
  line(ctx, tip, { x: target.x - player.facing * 4, y }, color)
  ctx.globalAlpha = 0.9
  fillRect(ctx, color, target.x - 6, y, 12, 1)
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
  addGlow(ctx, detected ? target.verdict.glow : 'rgba(58,255,122,.4)', target.x, y, 10)
  drawReadout(ctx, target, detected)
}

function drawReadout(ctx: Ctx, target: ScanTarget, detected: boolean): void {
  const top = target.y - TARGET_HEIGHT - 14
  if (detected) {
    if (Math.floor(target.time * 6) % 2) return
    drawPanel(ctx, target.x, top, target.verdict.text, target.verdict.color)
    return
  }
  const percent = Math.min(99, Math.round((target.time / target.detectTime) * 99))
  drawPanel(ctx, target.x, top, `SCAN ${percent}%`, BEAM)
}

function drawPanel(ctx: Ctx, x: number, y: number, text: string, color: string): void {
  const width = text.length * 4 + 3
  const left = Math.round(x - width / 2)
  fillRect(ctx, color, left - 1, y - 1, width + 2, 9)
  fillRect(ctx, '#05080a', left, y, width, 7)
  drawText(ctx, text, left + 2, y + 1, color)
}
