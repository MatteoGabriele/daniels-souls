import type { View } from '#engine/camera'
import { seededRandom } from '#engine/math'
import type { NitroBlast, Player } from '../entities'
import { AFTER_TIME, blastRadius, HIT_TIME } from '../nitro'
import { drawFxGlow } from './glow'

type Ctx = CanvasRenderingContext2D

const GREEN = '0,220,130'
const MINT = '200,255,230'
const BEAM_TIME = 0.5
const BEAM_DROP = 0.05
const BEAM_WIDTH = 9
const PULSE_TIME = 0.7
const PULSE_REACH = 120
const HIT_GLOW_TIME = 0.35
const EMBERS = 14

const easeOut = (value: number) => 1 - (1 - Math.min(1, value)) ** 3

export function drawNitroFx(ctx: Ctx, blast: NitroBlast, player: Player, view: View): void {
  const floor = blast.y + 10

  drawBeam(ctx, blast, view, floor)
  drawFloorPulse(ctx, blast, floor)
  drawShock(ctx, blast)
  drawHits(ctx, blast)
  drawEmbers(ctx, blast, floor)
  drawAura(ctx, blast, player)
}

function drawBeam(ctx: Ctx, blast: NitroBlast, view: View, floor: number): void {
  const t = blast.time / BEAM_TIME

  if (t >= 1) {
    return
  }

  const fade = (1 - t) ** 1.5
  const width = BEAM_WIDTH * fade + 1
  const bottom = view.y + (floor - view.y) * easeOut(blast.time / BEAM_DROP)
  const beam = ctx.createLinearGradient(blast.x - width, 0, blast.x + width, 0)

  beam.addColorStop(0, `rgba(${GREEN},0)`)
  beam.addColorStop(0.3, `rgba(${GREEN},${0.45 * fade})`)
  beam.addColorStop(0.5, `rgba(${MINT},${fade})`)
  beam.addColorStop(0.7, `rgba(${GREEN},${0.45 * fade})`)
  beam.addColorStop(1, `rgba(${GREEN},0)`)
  ctx.fillStyle = beam
  ctx.fillRect(blast.x - width, view.y, width * 2, bottom - view.y)
  drawFxGlow(ctx, blast.x, floor, 30 * fade + 6, GREEN, 0.7 * fade)
}

function drawFloorPulse(ctx: Ctx, blast: NitroBlast, floor: number): void {
  const progress = blast.time / PULSE_TIME

  if (progress >= 1) {
    return
  }

  const radiusX = 6 + PULSE_REACH * easeOut(progress)
  const fade = 1 - progress

  ctx.beginPath()
  ctx.ellipse(blast.x, floor, radiusX, radiusX * 0.12, 0, 0, Math.PI * 2)
  ctx.strokeStyle = `rgba(${GREEN},${0.3 * fade})`
  ctx.lineWidth = 2.5
  ctx.stroke()
  ctx.strokeStyle = `rgba(${MINT},${0.8 * fade})`
  ctx.lineWidth = 0.5
  ctx.stroke()
}

function drawShock(ctx: Ctx, blast: NitroBlast): void {
  if (blast.time >= HIT_TIME) {
    return
  }

  const radius = blastRadius(blast)
  const fade = 1 - blast.time / HIT_TIME

  const halo = ctx.createRadialGradient(
    blast.x,
    blast.y,
    Math.max(0, radius - 10),
    blast.x,
    blast.y,
    radius + 2,
  )

  halo.addColorStop(0, `rgba(${GREEN},0)`)
  halo.addColorStop(0.85, `rgba(${GREEN},${0.22 * fade})`)
  halo.addColorStop(1, `rgba(${GREEN},0)`)
  ctx.fillStyle = halo
  ctx.fillRect(blast.x - radius - 2, blast.y - radius - 2, radius * 2 + 4, radius * 2 + 4)
  ctx.beginPath()
  ctx.arc(blast.x, blast.y, radius, 0, Math.PI * 2)
  ctx.strokeStyle = `rgba(${MINT},${0.7 * fade})`
  ctx.lineWidth = 0.5
  ctx.stroke()
}

function drawHits(ctx: Ctx, blast: NitroBlast): void {
  for (const [enemy, struckAt] of blast.struck) {
    const age = (blast.time - struckAt) / HIT_GLOW_TIME

    if (age >= 1) {
      continue
    }

    const x = enemy.x
    const y = enemy.y - enemy.height / 2

    drawFxGlow(ctx, x, y, 14, MINT, 0.8 * (1 - age))
    ctx.beginPath()
    ctx.arc(x, y, 4 + 10 * easeOut(age), 0, Math.PI * 2)
    ctx.strokeStyle = `rgba(${MINT},${1 - age})`
    ctx.lineWidth = 0.4
    ctx.stroke()
  }
}

function drawEmbers(ctx: Ctx, blast: NitroBlast, floor: number): void {
  const random = seededRandom(Math.round(blast.x * 7 + blast.y))

  for (let i = 0; i < EMBERS; i++) {
    const spread = (random() - 0.5) * 70
    const start = random() * 0.25
    const life = 0.7 + random() * 0.6
    const rise = 20 + random() * 30
    const age = (blast.time - start) / life

    if (age < 0 || age >= 1) {
      continue
    }

    const x = blast.x + spread * (0.4 + easeOut(age) * 0.6)
    const y = floor - 2 - rise * easeOut(age)

    const emberColor = i % 3 ? MINT : GREEN

    drawFxGlow(ctx, x, y, 1.4, emberColor, 1 - age)
  }
}

function drawAura(ctx: Ctx, blast: NitroBlast, player: Player): void {
  const fade = 1 - blast.time / AFTER_TIME

  if (fade <= 0) {
    return
  }

  const breath = 0.85 + 0.15 * Math.sin(blast.time * 8)

  drawFxGlow(ctx, player.x, player.y - 10, 20 * breath, GREEN, 0.45 * fade)
}
