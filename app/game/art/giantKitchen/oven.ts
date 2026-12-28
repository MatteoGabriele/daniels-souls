import { fillRect, mixColor, noise } from '../../pixel'
import { COLORS, LOAF, OVEN } from './layout'
import { cloudAt, darker, lighter } from './shapes'

type Ctx = CanvasRenderingContext2D

const { left: LEFT, right: RIGHT, top: TOP, bottom: BOTTOM } = OVEN
const CRUST = ['#431b0c', '#6e3212', '#96501c', '#ba742c', '#d89a48', '#eec27a']
const BREAD = { half: 14, high: 13, scores: [-7, 0, 7] }
const SCORE_LONG = 9
const SOOT = '20,9,6'
const GREASE = '92,46,16'
const DRIPS = [[4, 3, 13], [13, 1, 7], [22, 2, 17], [37, 1, 9], [44, 4, 12]] as const

export function drawOvenWindow(ctx: Ctx): void {
  drawInside(ctx)
  drawRack(ctx, TOP + 8, 0.65)
  drawTray(ctx)
  drawLoaf(ctx)
  drawRack(ctx, LOAF.bottom + 4, 1)
  drawGlassDirt(ctx)
  drawReflection(ctx)
}

function drawInside(ctx: Ctx): void {
  for (let y = TOP; y < BOTTOM; y++) {
    for (let x = LEFT; x < RIGHT; x++) {
      const heat = Math.max(0, 1 - Math.hypot((x - (LEFT + RIGHT) / 2) / 34, (BOTTOM - y) / 30))
      const stain = cloudAt(x, y, 7) * 0.22
      fillRect(ctx, mixColor('#2e120c', '#d0701e', Math.round(Math.max(0, heat - stain + 0.1) * 12) / 12), x, y, 1, 1)
    }
  }
  for (const x of [LEFT + 2, RIGHT - 4]) for (let y = TOP + 3; y < BOTTOM - 2; y += 4) fillRect(ctx, '#5c2a14', x, y, 2, 1)
  for (let x = LEFT + 3; x < RIGHT - 3; x++) fillRect(ctx, noise(x) > 0.35 ? '#ffc25e' : '#f08a2c', x, BOTTOM - 2, 1, 1)
}

function drawRack(ctx: Ctx, y: number, strength: number): void {
  fillRect(ctx, `rgba(26,14,12,${strength})`, LEFT, y, RIGHT - LEFT, 1)
  for (let x = LEFT + 2; x < RIGHT; x += 4) fillRect(ctx, `rgba(40,20,14,${strength})`, x, y + 1, 1, 1)
  for (let x = LEFT; x < RIGHT; x += 7) fillRect(ctx, `rgba(232,150,80,${strength * 0.5})`, x, y, 2, 1)
}

function drawTray(ctx: Ctx): void {
  const { x, bottom } = LOAF
  const half = BREAD.half
  for (let dx = -half - 3; dx <= half + 3; dx++) {
    const lift = noise(dx * 3 + 7) > 0.55 ? 1 : 0
    fillRect(ctx, noise(dx + 90) > 0.5 ? '#c89a62' : '#a87840', x + dx, bottom - lift, 1, 1 + lift)
  }
  fillRect(ctx, '#7c7470', x - half - 4, bottom + 1, half * 2 + 9, 1)
  fillRect(ctx, '#3a2c2a', x - half - 3, bottom + 2, half * 2 + 7, 2)
  for (let i = 0; i < 5; i++) fillRect(ctx, '#241614', x - half + noise(i + 4) * half * 2, bottom + 2, 3, 1)
}

function drawLoaf(ctx: Ctx): void {
  const { x, bottom } = LOAF
  const { half, high, scores } = BREAD
  for (let dx = -half; dx <= half; dx++) {
    const rise = Math.round(high * (1 - Math.abs(dx / (half + 0.5)) ** 2.3) ** 0.55)
    for (let up = 0; up < rise; up++) {
      const [across, tall] = [dx / half, up / high]
      const blister = (cloudAt(dx + 60, up + 20, 3) - 0.5) * 0.36
      const round = 0.34 + tall * 0.52 - across * 0.14 - Math.abs(across) ** 3 * 0.34 + blister
      const underside = up < 2 ? -0.22 : 0
      const flour = tall > 0.4 && noise(dx * 11 + up * 5) > 0.93
      const tone = Math.max(0, Math.min(CRUST.length - 1, Math.floor((round + underside) * CRUST.length)))
      fillRect(ctx, flour ? '#f0dcb4' : CRUST[tone] ?? '#96501c', x + dx, bottom - 1 - up, 1, 1)
    }
  }
  for (const score of scores) drawScore(ctx, x + score, bottom)
}

function drawScore(ctx: Ctx, x: number, bottom: number): void {
  for (let step = 0; step < SCORE_LONG; step++) {
    const [left, y] = [x - 3 + Math.round(step * 0.7), bottom - 3 - step]
    const isEnd = step === 0 || step === SCORE_LONG - 1
    fillRect(ctx, '#5a2610', left + (isEnd ? 1 : 3), y, 1, 1)
    if (isEnd) continue
    fillRect(ctx, '#e2b066', left, y, 1, 1)
    fillRect(ctx, '#f6dca6', left + 1, y, 2, 1)
  }
}

function drawGlassDirt(ctx: Ctx): void {
  for (let y = TOP; y < BOTTOM; y++) {
    for (let x = LEFT; x < RIGHT; x++) {
      const edge = Math.min(x - LEFT, RIGHT - 1 - x, (y - TOP) * 1.3, (BOTTOM - 1 - y) * 1.5)
      const crust = Math.max(0, 1 - edge / 9) * (0.35 + cloudAt(x, y, 4) * 0.75)
      const film = Math.max(0, cloudAt(x + 300, y + 90, 9) - 0.42) * 0.8
      const wiped = Math.abs(Math.hypot(x - LEFT - 6, y - BOTTOM - 8) - 31) < 3 ? 0.35 : 1
      const alpha = Math.round(Math.min(0.82, crust * 0.8 + film * wiped) * 10) / 10
      if (alpha > 0) fillRect(ctx, `rgba(${crust > film ? SOOT : GREASE},${alpha})`, x, y, 1, 1)
    }
  }
  for (const [dx, wide, long] of DRIPS) {
    fillRect(ctx, `rgba(${GREASE},.5)`, LEFT + dx, TOP, 1, long)
    if (wide > 1) fillRect(ctx, `rgba(${SOOT},.35)`, LEFT + dx + 1, TOP, 1, Math.round(long * 0.6))
    fillRect(ctx, `rgba(${SOOT},.6)`, LEFT + dx, TOP + long, wide > 2 ? 2 : 1, 2)
  }
  for (let i = 0; i < 34; i++) {
    const [x, y] = [LEFT + 1 + noise(i * 3) * (RIGHT - LEFT - 3), TOP + 1 + noise(i * 5 + 2) ** 0.7 * (BOTTOM - TOP - 3)]
    fillRect(ctx, `rgba(${i % 3 ? SOOT : GREASE},.55)`, x, y, i % 7 ? 1 : 2, 1)
  }
}

function drawReflection(ctx: Ctx): void {
  for (let row = 0; row < BOTTOM - TOP - 4; row++) {
    const x = RIGHT - 24 - Math.round(row * 0.55)
    if (noise(row * 7) > 0.25) fillRect(ctx, 'rgba(255,226,190,.09)', x, TOP + 2 + row, 4, 1)
    if (noise(row * 3 + 1) > 0.45) fillRect(ctx, 'rgba(255,226,190,.12)', x + 6, TOP + 2 + row, 1, 1)
  }
  fillRect(ctx, lighter(COLORS.iron, 0.18), LEFT - 1, BOTTOM, RIGHT - LEFT + 2, 1)
  for (let i = 0; i < 8; i++) fillRect(ctx, darker('#c08040', 0.2), LEFT + noise(i + 60) * (RIGHT - LEFT - 2), BOTTOM, 1, 1)
}
