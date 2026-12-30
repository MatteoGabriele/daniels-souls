import { addGlow, drawSheetFrame, fillEllipse, loadSheet, type Sheet } from '#engine/pixel'
import sunData from '~/assets/bosses/sun.json'
import sunUrl from '~/assets/bosses/sun.png'
import type { Enemy } from '../entities'

type Ctx = CanvasRenderingContext2D
type SunClip = keyof typeof sunData.clips

const CENTER = 35
const SINK = 1
const WINDUPS = new Set<Enemy['state']>(['slamWindup', 'tossWindup', 'chargeWindup'])

let sheet: Sheet<SunClip> | undefined

export function drawBoss(ctx: Ctx, enemy: Enemy, warning: boolean): void {
  sheet ??= loadSheet(sunUrl, sunData)

  if (enemy.onGround) {
    fillEllipse(ctx, enemy.x, enemy.y, 26, 2, 'rgba(0,0,0,.35)')
  }

  const isWindingUp = WINDUPS.has(enemy.state)
  const shake = Math.floor(enemy.animTime * 30) % 2 ? 1 : -1
  const shudder = isWindingUp ? shake : 0
  const isBurning = enemy.stompGuard > 0 && Math.floor(enemy.animTime * 12) % 2 === 0
  const calmClip = isBurning ? 'scorch' : 'spin'
  const isThreatening = warning || isWindingUp
  const clip = isThreatening ? 'glare' : calmClip
  const frame = Math.round((-enemy.spin / (Math.PI * 2)) * sunData.clips[clip].count)

  drawSheetFrame(ctx, sheet, {
    clip,
    frame,
    x: enemy.x + shudder,
    y: enemy.y + SINK,
    flash: enemy.flash > 0,
  })
}

export function drawBossGlow(ctx: Ctx, enemy: Enemy, warning: boolean): void {
  const y = enemy.y - CENTER + SINK

  addGlow(ctx, 'rgba(255,200,80,.45)', enemy.x, y, 16)
  addGlow(ctx, 'rgba(226,104,62,.25)', enemy.x, y, 48, 0.6)

  if (warning) {
    addGlow(ctx, 'rgba(255,40,40,.6)', enemy.x, y, 18)
  }
}
