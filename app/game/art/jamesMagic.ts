import { noise } from '#engine/math'
import { addGlow, fillRect } from '#engine/pixel'
import { JAMES_WORK } from '../james'
import { createCanvas } from './backdrop'
import type { Carton } from './carton/carton'
import { drawCarton, renderCarton, shadeCarton } from './carton/render'
import { boxDepthIn } from './floorView'
import { drawFixedPackage } from './fixedPackage'
import { DEN, HOVER } from './jamesLayout'

type Ctx = CanvasRenderingContext2D

export type FloatingSprites = HTMLCanvasElement[][]

const {
  rise: RISE,
  squeezes: SQUEEZES,
  squeezeTime: SQUEEZE_TIME,
  send: SEND,
  gone: GONE,
} = JAMES_WORK

const SIZES = [
  { width: 13, height: 9 },
  { width: 10, height: 8 },
  { width: 8, height: 6 },
]

const TILTS = [-0.24, -0.12, 0, 0.12, 0.24]
const SEEDS = [31, 12, 7]
const SHADE = 'rgba(20,11,32,.16)'
const SPRITE_SIZE = 36
const START_Y = DEN.floor + 4
const SPARKS = 9
const DUST = { count: 14, time: 1.1 }
const BURST = { count: 22, time: 1, flash: 0.22 }
const LIGHT = 'rgba(90,255,170,.5)'

const ease = (share: number) => share * share * (3 - 2 * share)

const shareOf = (time: number, from: number, to: number) =>
  Math.max(0, Math.min(1, (time - from) / (to - from)))

export function bakeFloating(label: Carton['label'] = 'slip'): FloatingSprites {
  const fixed = bakeFixed()

  const packages = SIZES.map((size, i) =>
    bakeTilts({
      ...size,
      depth: boxDepthIn('service'),
      seed: SEEDS[i] ?? 0,
      wear: 'battered',
      label: i < 2 ? label : 'none',
    }),
  )

  return [...packages, TILTS.map(() => fixed)]
}

const bakeTilts = (carton: Carton): HTMLCanvasElement[] => {
  const tiltedPackages = TILTS.map((tilt) => {
    const [canvas, ctx] = createCanvas(SPRITE_SIZE, SPRITE_SIZE)

    drawCarton(
      ctx,
      shadeCarton(renderCarton(carton, tilt), SHADE),
      SPRITE_SIZE / 2,
      SPRITE_SIZE / 2,
    )

    return canvas
  })

  return tiltedPackages
}

function bakeFixed(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(SPRITE_SIZE, SPRITE_SIZE)

  drawFixedPackage(ctx, SPRITE_SIZE / 2, SPRITE_SIZE / 2)

  return canvas
}

const layerAt = (time: number) => SQUEEZES.filter((start) => time > start + SQUEEZE_TIME / 2).length

function heightOf(time: number): number {
  const lifted = START_Y + (HOVER.y - START_Y) * ease(shareOf(time, 0.2, RISE))

  return lifted + (DEN.ceiling - 12 - HOVER.y) * shareOf(time, SEND, GONE) ** 2
}

export function drawFloatingPackage(
  ctx: Ctx,
  sprites: FloatingSprites,
  time: number,
  clock: number,
): void {
  if (time > GONE) {
    return
  }

  const layer = layerAt(time)
  const x = HOVER.x
  const y = heightOf(time) + Math.sin(clock * 2.4) * 1.5

  const forces = SQUEEZES.map((start) => {
    const share = shareOf(time, start, start + SQUEEZE_TIME)

    return Math.sin(share * Math.PI)
  })

  const force = Math.max(0, ...forces)

  const tilt = TILTS[Math.round((Math.sin(clock * 1.7) * 0.5 + 0.5) * (TILTS.length - 1))]
  const image = sprites[layer]?.[TILTS.indexOf(tilt ?? 0)]

  ctx.save()
  ctx.beginPath()
  ctx.rect(DEN.left, DEN.ceiling, HOVER.x, DEN.floor - DEN.ceiling)
  ctx.clip()
  addGlow(ctx, LIGHT, x, y, 18 + Math.round(force * 5) * 2, 0.35 + layer * 0.12 + force * 0.3)

  if (image) {
    ctx.drawImage(image, Math.round(x) - SPRITE_SIZE / 2, Math.round(y) - SPRITE_SIZE / 2)
  }

  if (force > 0.8) {
    addGlow(ctx, 'rgba(220,255,235,.8)', x, y, 14, force * 0.7)
  }

  drawSparks(ctx, x, y, clock, force)
  ctx.restore()
}

function drawSparks(ctx: Ctx, x: number, y: number, clock: number, force: number): void {
  for (let i = 0; i < SPARKS; i++) {
    const angle = clock * (1.6 + noise(i) * 0.8) + i * 2.4
    const reach = (15 + noise(i + 20) * 5) * (1 - force * 0.4)

    ctx.globalAlpha = 0.45 + 0.55 * noise(Math.floor(clock * 6) + i * 9)

    const sparkColor = i % 3 ? '#7af0b4' : '#e8fff2'

    fillRect(ctx, sparkColor, x + Math.cos(angle) * reach, y + Math.sin(angle) * reach * 0.55, 1, 1)
  }

  ctx.globalAlpha = 1
}

export function drawDependencyDust(ctx: Ctx, time: number): void {
  for (const start of SQUEEZES) {
    const age = time - start - SQUEEZE_TIME / 2

    if (age < 0 || age > DUST.time) {
      continue
    }

    for (let i = 0; i < DUST.count; i++) {
      const side = noise(start + i) - 0.5
      const x = HOVER.x + side * (18 + 34 * age)
      const startY = HOVER.y - 4 + noise(start * 3 + i) * 10
      const y = startY - 14 * age + 84 * age * age

      if (y > DEN.floor - 14 || noise(i + start * 9) < age * 0.75) {
        continue
      }

      const dustColor = i % 3 ? '#b8946a' : '#6e5634'
      const isBig = Boolean(age < 0.5 && i % 2)
      const dustWidth = isBig ? 2 : 1

      fillRect(ctx, dustColor, x, y, dustWidth, 1)
    }
  }
}

export function drawVanish(ctx: Ctx, age: number): void {
  if (age > BURST.time) {
    return
  }

  const { x, y } = HOVER
  const share = age / BURST.time

  addGlow(ctx, LIGHT, x, y, 34, 0.8 * (1 - share))

  if (age < BURST.flash) {
    const reach = Math.round(14 * (1 - age / BURST.flash)) + 2

    fillRect(ctx, '#e8fff2', x - reach, y, reach * 2 + 1, 1)
    fillRect(ctx, '#e8fff2', x, y - reach, 1, reach * 2 + 1)
    fillRect(ctx, '#ffffff', x - 2, y - 2, 5, 5)
  }

  for (let i = 0; i < BURST.count; i++) {
    if (noise(i * 3.7) < share * 0.9) {
      continue
    }

    const angle = (i / BURST.count) * Math.PI * 2 + noise(i) * 0.4
    const reach = (16 + noise(i + 40) * 14) * (1 - (1 - share) ** 3)
    const isBig = i % 3 === 0 && share < 0.4
    const size = isBig ? 2 : 1
    const sparkColor = i % 3 ? '#7af0b4' : '#e8fff2'

    fillRect(
      ctx,
      sparkColor,
      x + Math.cos(angle) * reach,
      y + Math.sin(angle) * reach * 0.8,
      size,
      size,
    )
  }
}
