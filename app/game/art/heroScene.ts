import type { View } from '#engine/camera'
import { addGlow, fillEllipse, fillRect } from '#engine/pixel'
import type { Cat } from '../cat'
import { VIEW_HEIGHT } from '../constants'
import type { Player } from '../entities'
import { HERO, STRIKES, type HeroScene } from '../heroScene'
import type { Point } from '../level'
import { drawDaniel, FLASH_COLORS, LOOK_COLORS, type Look } from '../sprites'
import { drawCat } from './cat'
import { drawRoaringWarcat, drawWarcat, drawWarcatSilhouette } from './warcat/draw'
import type { WarcatFrames } from './warcat/frames'
import { drawBolt } from './lightning'
import { drawPosedSword, posedSwordTip, type SwordPose } from './sword'
import { viewport } from '../viewport'

type Ctx = CanvasRenderingContext2D

const VEIL = 0.72
const VEIL_IN = 0.8
const VEIL_OUT = 0.6
const BOLT_TIME = 0.28
const FLICKER_TIME = 0.6
const FLASH_TIME = 0.35
const ROAR_TIME = 1.1
const RAYS = 14
const RAY_DIP = 0.1
const RAY_LENGTH = 110

const clamp = (value: number) => Math.max(0, Math.min(1, value))
const progress = (time: number, from: number, to: number) => clamp((time - from) / (to - from))

export function drawHeroScene(
  ctx: Ctx,
  scene: HeroScene,
  player: Player,
  cat: Cat | null,
  warcat: WarcatFrames,
  clock: number,
  view: View,
): void {
  const time = scene.time
  const sword = swordPose(time)
  const tip = posedSwordTip(player, sword)

  drawVeil(ctx, time, view)

  if (time >= HERO.hero) {
    drawRays(ctx, { x: player.x, y: player.y - 12 }, time)
  }

  if (cat) {
    drawSceneCat(ctx, cat, warcat, time, clock)
  }

  drawSceneDaniel(ctx, player, time, sword)
  drawSkyBolts(ctx, tip, time, view)

  if (cat && time >= HERO.beam && time < HERO.battleCat) {
    drawBolt(ctx, tip, { x: cat.x, y: cat.y - 6 }, Math.floor(time * 20), 4)
  }

  drawFlash(ctx, time, view)
}

function swordPose(time: number): SwordPose {
  if (time < HERO.aim) {
    return { from: 'guard', to: 'raised', amount: progress(time, HERO.lift, HERO.raised) }
  }

  if (time < HERO.salute) {
    return { from: 'raised', to: 'aimed', amount: progress(time, HERO.aim, HERO.beam) }
  }

  return { from: 'aimed', to: 'raised', amount: progress(time, HERO.salute, HERO.saluted) }
}

function drawVeil(ctx: Ctx, time: number, view: View): void {
  ctx.globalAlpha =
    VEIL * Math.min(progress(time, 0, VEIL_IN), 1 - progress(time, HERO.end - VEIL_OUT, HERO.end))

  fillRect(ctx, '#020a0c', view.x, view.y, viewport.width, VIEW_HEIGHT)
  ctx.globalAlpha = 1
}

function drawRays(ctx: Ctx, center: Point, time: number): void {
  const strength = 1 - progress(time, HERO.end - VEIL_OUT, HERO.end)

  for (let i = 0; i < RAYS; i++) {
    const angle = (i / RAYS) * Math.PI * 2 + time * 0.25

    if (Math.sin(angle) > RAY_DIP) {
      continue
    }

    for (let r = 16; r < RAY_LENGTH; r += 2) {
      ctx.globalAlpha = 0.3 * strength * (1 - r / RAY_LENGTH)

      const size = 2 + Math.floor(r / 24)
      const rayColor = i % 2 ? '#00dc82' : '#ffe27a'

      fillRect(
        ctx,
        rayColor,
        center.x + Math.cos(angle) * r,
        center.y + Math.sin(angle) * r,
        size,
        size,
      )
    }
  }

  ctx.globalAlpha = 1
}

function isChanged(time: number, at: number): boolean {
  if (time >= at) {
    return true
  }

  const left = at - time

  return left < FLICKER_TIME && Math.floor((FLICKER_TIME - left) ** 2 * 40) % 2 === 1
}

const isGlowing = (time: number, at: number) => time > at - FLICKER_TIME && time < at + 0.12

function drawSceneCat(ctx: Ctx, cat: Cat, warcat: WarcatFrames, time: number, clock: number): void {
  if (time >= HERO.beam) {
    addGlow(ctx, 'rgba(0,220,130,.35)', cat.x, cat.y - 8, 26)
  }

  const glowing = isGlowing(time, HERO.battleCat)

  if (!isChanged(time, HERO.battleCat)) {
    drawCat(ctx, cat, clock, glowing)
  } else if (glowing) {
    drawWarcatSilhouette(ctx, warcat, cat, clock)
  } else if (time < HERO.battleCat + ROAR_TIME) {
    drawRoaringWarcat(ctx, warcat, cat, clock)
  } else {
    drawWarcat(ctx, warcat, cat, clock)
  }
}

function drawSceneDaniel(ctx: Ctx, player: Player, time: number, sword: SwordPose): void {
  const look: Look = isChanged(time, HERO.hero) ? 'hero' : 'nuxt'
  const palette = isGlowing(time, HERO.hero) ? FLASH_COLORS : LOOK_COLORS[look]

  if (player.onGround) {
    fillEllipse(ctx, player.x, player.y, 7, 1, 'rgba(0,0,0,.5)')
  }

  if (time >= HERO.charge) {
    addGlow(ctx, 'rgba(0,220,130,.4)', player.x, player.y - 12, 28)
  }

  drawDaniel(ctx, {
    x: player.x,
    y: player.y,
    facing: player.facing,
    legs: player.onGround ? 'stance' : 'air',
    arm: 'grip',
    look,
    palette,
  })

  const isCharging = time >= HERO.raised && time < HERO.aim
  const glint = isCharging ? (time * 1.5) % 1 : 0

  drawPosedSword(ctx, player, palette, sword, glint)
}

function drawSkyBolts(ctx: Ctx, tip: Point, time: number, view: View): void {
  STRIKES.forEach((strike, i) => {
    const last = i === STRIKES.length - 1

    const boltEnd = last ? HERO.hero : strike + BOLT_TIME

    if (time < strike || time >= boltEnd) {
      return
    }

    const seed = Math.floor(time * 18) + i * 40

    drawBolt(ctx, { x: tip.x + (i - 1) * 36, y: view.y }, tip, seed)

    if (last) {
      drawBolt(ctx, { x: tip.x - 40, y: view.y }, tip, seed + 90)
    }
  })
}

function drawFlash(ctx: Ctx, time: number, view: View): void {
  const flashTimes = [HERO.hero, HERO.battleCat]

  const flash = Math.max(
    0,
    ...flashTimes.map((at) => {
      if (time < at) {
        return 0
      }

      return 1 - (time - at) / FLASH_TIME
    }),
  )

  if (flash <= 0) {
    return
  }

  ctx.globalAlpha = flash * 0.85
  fillRect(ctx, '#f0fff8', view.x, view.y, viewport.width, VIEW_HEIGHT)
  ctx.globalAlpha = 1
}
