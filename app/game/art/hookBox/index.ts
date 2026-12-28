import { gloveAt, HOOK, hookBox, isHookBoxOpen } from '../../hookBox'
import { addGlow, drawRing, fillRect, noise } from '../../pixel'
import type { World } from '../../world'
import { drawGlove, drawSparkle } from './glove'
import { drawPackage, HOOK_BOX } from './package'

type Ctx = CanvasRenderingContext2D

const KNOCK_TIME = 0.07
const TRAIL = { count: 12, step: 0.022, ghosts: 3 }
const AURA = { count: 26, height: 34 }
const RED_GLOW = 'rgba(255,70,50,.5)'

const isKnocking = (time: number) => HOOK.knocks.some((start) => time >= start && time < start + KNOCK_TIME)

export function drawHookBox(ctx: Ctx, world: World): void {
  const { x, y } = hookBox
  const isOpen = isHookBoxOpen(world)
  const time = world.hookScene?.time ?? null
  const jolt = time !== null && isKnocking(time) ? 1 : 0
  fillRect(ctx, 'rgba(6,4,12,.5)', x - HOOK_BOX.width / 2 - 1, y - 1, HOOK_BOX.width + 19, 1)
  drawPackage(ctx, x, y, isOpen, jolt)
  if (time !== null && time >= HOOK.open) drawBeam(ctx, x, y - HOOK_BOX.height, time - HOOK.open)
}

function drawBeam(ctx: Ctx, x: number, y: number, age: number): void {
  const strength = Math.min(1, age * 8) * Math.max(0, 1 - age / (HOOK.swirl - HOOK.open))
  if (strength <= 0) return
  ctx.globalCompositeOperation = 'lighter'
  for (let rise = 0; rise < 30; rise++) {
    const half = 7 + rise * 0.22
    const alpha = 0.34 * strength * (1 - rise / 30)
    fillRect(ctx, `rgba(255,120,70,${alpha.toFixed(3)})`, x - half, y - rise, half * 2, 1)
    fillRect(ctx, `rgba(255,220,160,${(alpha * 0.7).toFixed(3)})`, x - half * 0.4, y - rise, half * 0.8, 1)
  }
  ctx.globalCompositeOperation = 'source-over'
  addGlow(ctx, RED_GLOW, x, y, 22, strength)
}

export function drawHookGlove(ctx: Ctx, world: World, layer: 'back' | 'front'): void {
  const time = world.hookScene?.time ?? null
  if (time === null) return
  const isHere = (at: number) => gloveAt(world, at)?.isFront === (layer === 'front')
  for (let i = TRAIL.count; i > 0; i--) {
    const spot = isHere(time - i * TRAIL.step) ? gloveAt(world, time - i * TRAIL.step) : null
    if (!spot) continue
    const fade = 1 - i / (TRAIL.count + 1)
    if (time > HOOK.swirl) addGlow(ctx, RED_GLOW, spot.x, spot.y, 8, fade * 0.4)
    if (time > HOOK.swirl && i % 3 === 0 && i <= TRAIL.ghosts * 3) drawGlove(ctx, spot.x, spot.y, spot.angle, spot.scale, fade * 0.3)
    drawSparkle(ctx, spot.x, spot.y, Math.floor((time - i * TRAIL.step) * 45), fade)
  }
  const glove = isHere(time) ? gloveAt(world, time) : null
  if (glove) {
    addGlow(ctx, RED_GLOW, glove.x, glove.y, 16, 0.7)
    ctx.save()
    if (time < HOOK.top) clipToOpening(ctx)
    drawGlove(ctx, glove.x, glove.y, glove.angle, glove.scale)
    ctx.restore()
  }
  if (time >= HOOK.hit) drawPower(ctx, world, time - HOOK.hit, layer)
}

function clipToOpening(ctx: Ctx): void {
  ctx.beginPath()
  ctx.rect(hookBox.x - 40, 0, 80, hookBox.y - HOOK_BOX.height)
  ctx.clip()
}

function drawPower(ctx: Ctx, { player: { x, y } }: World, age: number, layer: 'back' | 'front'): void {
  const strength = Math.min(1, (HOOK.end - HOOK.hit - age) / 0.5)
  if (layer === 'back') addGlow(ctx, RED_GLOW, x, y - 10, 30, strength * (0.75 + Math.sin(age * 22) * 0.2))
  for (let i = layer === 'back' ? 0 : 1; i < AURA.count; i += 2) {
    const rise = (age * (1.3 + noise(i) * 0.9) + noise(i + 40)) % 1
    const side = (noise(i + 80) - 0.5) * 20 * (1 - rise * 0.45)
    ctx.globalAlpha = strength * (1 - rise)
    fillRect(ctx, rise < 0.3 ? '#ffe6a0' : i % 3 ? '#ff6a3c' : '#e83434', x + side, y - rise * AURA.height, 1, i % 4 ? 2 : 3)
  }
  ctx.globalAlpha = 1
  if (layer === 'back' || age > 0.45) return
  const fade = 1 - age / 0.45
  addGlow(ctx, 'rgba(255,240,210,.9)', x, y - 11, 26, fade)
  ctx.globalAlpha = fade
  drawRing(ctx, x, y - 11, 5 + age * 90, '#ffd070')
  drawRing(ctx, x, y - 11, 3 + age * 62, '#ff5a4a')
  ctx.globalAlpha = 1
}
