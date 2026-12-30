import { addGlow, fillRect } from '#engine/pixel'
import { attackProgress, PUNCH, SWORD } from '../attacks'
import type { Player } from '../entities'
import { drawGlove } from './hookBox/glove'

type Ctx = CanvasRenderingContext2D

const LOW = { x: 0, y: -5, angle: Math.PI * 0.8 }
const HIGH = { x: 12, y: -12, angle: Math.PI * 0.42 }
const PULL_BACK = 5
const GHOSTS = [0.24, 0.16, 0.08]
const RED_GLOW = 'rgba(255,70,50,.5)'

const WAVES = [
  { color: '#fff2d8', delay: 0, radius: 9 },
  { color: '#ff9a50', delay: 0.08, radius: 8 },
  { color: '#e83c34', delay: 0.16, radius: 7 },
]

const FIST_WAVE = { reach: 12, travel: 24, size: 1, height: -11 }
const SWORD_WAVE = { reach: 24, travel: 26, size: 1.7, height: -13 }

const shareOf = (value: number, from: number, to: number) =>
  Math.max(0, Math.min(1, (value - from) / (to - from)))

function gloveOn(player: Player, progress: number) {
  const swing = 1 - (1 - shareOf(progress, PUNCH.strikeFrom, 0.42)) ** 3
  const pull = shareOf(progress, PUNCH.strikeTo, 0.7) * PULL_BACK
  const between = (from: number, to: number) => from + (to - from) * swing

  return {
    x: player.x + player.facing * (between(LOW.x, HIGH.x) - pull),
    y: player.y + between(LOW.y, HIGH.y) + Math.sin(swing * Math.PI) * 3,
    angle: player.facing * between(LOW.angle, HIGH.angle),
  }
}

function drawForceGlove(ctx: Ctx, player: Player, progress: number): void {
  const fade = 1 - shareOf(progress, 0.66, 0.92)

  if (progress > PUNCH.strikeFrom) {
    GHOSTS.forEach((lag, i) => {
      const ghost = gloveOn(player, progress - lag)

      drawGlove(ctx, ghost.x, ghost.y, ghost.angle, 0.7, fade * (0.14 + i * 0.12))
    })
  }

  const { x, y, angle } = gloveOn(player, progress)

  addGlow(ctx, RED_GLOW, x, y, 14, fade)

  const size = progress > PUNCH.strikeFrom ? 0.8 : 0.55

  drawGlove(ctx, x, y, angle, size, fade)
}

function drawAirWave(
  ctx: Ctx,
  { x, y, facing }: Player,
  share: number,
  wave: typeof FIST_WAVE,
): void {
  for (const { color, delay, radius } of WAVES) {
    const age = shareOf(share, delay, 1)

    if (age <= 0 || age >= 1) {
      continue
    }

    const size = (radius + age * 7) * wave.size
    const front = x + facing * (wave.reach + age * wave.travel - size * 0.7)

    ctx.globalAlpha = 1 - age

    for (let angle = -1.05; angle <= 1.05; angle += 1 / size) {
      const thickness = Math.abs(angle) < 0.55 ? 2 : 1

      fillRect(
        ctx,
        color,
        front + facing * Math.cos(angle) * size,
        y + wave.height + Math.sin(angle) * size,
        thickness,
        1,
      )
    }
  }

  ctx.globalAlpha = 1
}

export function drawForcePunch(ctx: Ctx, player: Player, hasSword: boolean): void {
  if (player.attack?.combo !== 2) {
    return
  }

  const progress = attackProgress(player.attack)

  if (hasSword) {
    drawAirWave(ctx, player, shareOf(progress, SWORD.strikeFrom + 0.08, 1), SWORD_WAVE)

    return
  }

  drawForceGlove(ctx, player, progress)
  drawAirWave(ctx, player, shareOf(progress, PUNCH.strikeFrom + 0.1, 1), FIST_WAVE)
}
