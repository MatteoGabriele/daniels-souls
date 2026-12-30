import { noise } from '#engine/math'
import { addGlow, fillRect } from '#engine/pixel'
import { fogOf, type StageArt, type TerraceArt } from './bake'
import type { Window } from './layout'
import { drawBooth, drawPortalBack, drawPortalFront } from './portal'

type Ctx = CanvasRenderingContext2D

type DrawStage = (ctx: Ctx, art: TerraceArt, stage: StageArt, clock: number, view: Window) => void

const HOT = ['#fff0b0', '#ffc050', '#ff8a2a', '#c8481a']
const SWING = { period: 1.5, strike: 0.62, sparks: 0.24 }
const MARCH_SPEED = 13

const WATER = {
  deep: '#0e4a58',
  body: '#1a7484',
  light: '#7ae0e0',
  glass: '#a8d8e0',
  metal: '#5a6a74',
}

const isVisible = (x: number, view: Window) => x > view.from && x < view.to
const hot = (i: number) => HOT[Math.min(HOT.length - 1, Math.max(0, i))] ?? '#ff8a2a'
const grow = (size: number, scale: number) => Math.max(1, Math.round(size * scale))

function stand(ctx: Ctx, image: HTMLCanvasElement | undefined, x: number, floor: number): void {
  if (image) {
    ctx.drawImage(image, Math.round(x - image.width / 2), floor - image.height)
  }
}

function drawMelt(ctx: Ctx, art: TerraceArt, stage: StageArt, clock: number, view: Window): void {
  const { floor, scale } = art.terrace

  stage.slots.forEach((x, i) => {
    if (!isVisible(x, view)) {
      return
    }

    const half = grow(9, scale)
    const potTop = floor - grow(46, scale)
    const potHeight = grow(13, scale)
    const iron = fogOf(art.terrace, '#7a6a68', true)

    const chainSides = [-half, half - 1]

    for (const side of chainSides) {
      fillRect(ctx, iron, x + side, 0, 1, potTop)
    }

    for (let row = 0; row < potHeight; row++) {
      const width = Math.round(half - row * 0.35)

      const rowColor = row === 1 ? iron : fogOf(art.terrace, '#4a3a3c', true)

      fillRect(ctx, rowColor, x - width, potTop + row, width * 2, 1)
    }

    fillRect(ctx, hot(1), x - half + 1, potTop, half * 2 - 2, 1)

    const pourX = x + half - 1

    for (let y = potTop + 1; y < floor - 1; y++) {
      const pulse = Math.floor(y * 0.5 - clock * 16 + i * 3) % 4 === 0

      const pourColor = pulse ? hot(0) : hot(1)

      fillRect(ctx, pourColor, pourX, y, grow(2, scale), 1)
    }

    const basin = grow(14, scale)

    fillRect(
      ctx,
      fogOf(art.terrace, '#5a4442', true),
      pourX - basin / 2 - 1,
      floor - grow(5, scale),
      basin + 2,
      grow(5, scale),
    )

    fillRect(
      ctx,
      hot(1 + (Math.floor(clock * 5 + i) % 2)),
      pourX - basin / 2,
      floor - grow(5, scale),
      basin,
      1,
    )

    addGlow(ctx, 'rgba(255,130,40,.4)', pourX, floor - grow(6, scale), grow(24, scale), 0.7)
    addGlow(ctx, 'rgba(255,130,40,.3)', x, potTop, grow(18, scale), 0.5)

    const workerX = pourX + grow(17, scale)

    stand(ctx, art.workers[i % art.workers.length], workerX, floor)

    const stir = Math.sin(clock * 2.4 + i * 2) * 3 * scale

    for (let t = 0; t <= 8; t++) {
      fillRect(
        ctx,
        fogOf(art.terrace, '#c09060', true),
        workerX - (grow(14, scale) * t) / 8 + stir * (t / 8),
        floor - grow(9, scale) + (grow(3, scale) * t) / 8,
        1,
        1,
      )
    }
  })
}

function drawMould(
  ctx: Ctx,
  x: number,
  floor: number,
  scale: number,
  heat: number,
  iron: string,
): void {
  const height = grow(16, scale)
  const half = grow(5, scale)
  const color = hot(heat)

  fillRect(ctx, iron, x - half, floor - height, half * 2, height)

  const head = grow(4, scale)

  fillRect(ctx, color, x - head / 2, floor - height + 1, head, head)

  fillRect(
    ctx,
    color,
    x - head * 0.75,
    floor - height + head + 2,
    Math.round(head * 1.5),
    grow(5, scale),
  )

  fillRect(ctx, color, x - head * 0.75, floor - grow(5, scale), grow(2, scale), grow(4, scale))

  fillRect(
    ctx,
    color,
    x + head * 0.75 - grow(2, scale),
    floor - grow(5, scale),
    grow(2, scale),
    grow(4, scale),
  )
}

function drawSmash(ctx: Ctx, art: TerraceArt, stage: StageArt, clock: number, view: Window): void {
  const { floor, scale } = art.terrace
  const iron = fogOf(art.terrace, '#4a3e42', true)

  stage.slots.forEach((x, i) => {
    if (!isVisible(x, view)) {
      return
    }

    const phase = ((clock + i * 0.37) / SWING.period) % 1
    const since = (phase - SWING.strike) * SWING.period
    const struck = since >= 0 && since < SWING.sparks
    const mouldX = x + grow(8, scale)
    const workerX = x - grow(7, scale)

    const mouldStage = struck ? 0 : 1 + (i % 3)

    drawMould(ctx, mouldX, floor, scale, mouldStage, iron)
    stand(ctx, art.workers[(i + 1) % art.workers.length], workerX, floor)
    drawHammer(ctx, art, workerX, phase)

    const glowPower = struck ? 0.9 : 0.45

    addGlow(ctx, 'rgba(255,120,40,.4)', mouldX, floor - grow(8, scale), grow(16, scale), glowPower)

    if (struck) {
      drawSparks(ctx, mouldX - grow(4, scale), floor - grow(13, scale), since, scale, i)
    }
  })
}

function drawHammer(ctx: Ctx, art: TerraceArt, x: number, phase: number): void {
  const { floor, scale } = art.terrace

  let lift: number

  if (phase < SWING.strike) {
    lift = Math.min(1, phase / (SWING.strike * 0.8))
  } else {
    lift = Math.max(0, (phase - SWING.strike - 0.2) * 0.4)
  }

  const angle = -0.15 - lift * 1.9
  const shoulder = { x: x + scale, y: floor - grow(9, scale) }
  const length = 10 * scale

  for (let r = 1; r <= length; r++) {
    const handleColor = r < length * 0.4 ? '#d8a07a' : '#a87848'

    fillRect(
      ctx,
      fogOf(art.terrace, handleColor, true),
      shoulder.x + Math.cos(angle) * r,
      shoulder.y + Math.sin(angle) * r,
      1,
      1,
    )
  }

  const head = grow(3, scale)

  fillRect(
    ctx,
    fogOf(art.terrace, '#b0b4c0', true),
    shoulder.x + Math.cos(angle) * length - 1,
    shoulder.y + Math.sin(angle) * length - head / 2,
    head,
    head,
  )
}

function drawSparks(
  ctx: Ctx,
  x: number,
  y: number,
  age: number,
  scale: number,
  seed: number,
): void {
  for (let k = 0; k < 6; k++) {
    const angle = -Math.PI * (0.1 + 0.8 * noise(seed * 9 + k))
    const reach = (20 + noise(seed + k * 5) * 40) * scale * age * 2.4
    const sparkColor = k % 2 ? hot(0) : hot(1)

    fillRect(
      ctx,
      sparkColor,
      x + Math.cos(angle) * reach,
      y + Math.sin(angle) * reach + age * age * 120 * scale,
      1,
      1,
    )
  }
}

export interface Tank {
  x: number
  floor: number
  scale: number
  phase: number
}

export function drawTankWater(
  ctx: Ctx,
  tank: Tank,
  content: HTMLCanvasElement | undefined,
  tone: (color: string) => string,
  clock: number,
): void {
  const { x, floor, scale, phase } = tank
  const half = grow(9, scale)
  const height = grow(36, scale)
  const top = floor - height
  const cap = grow(3, scale)

  fillRect(ctx, tone(WATER.deep), x - half, top, half * 2, height)

  fillRect(
    ctx,
    tone(WATER.body),
    x - half + 1,
    top + cap + 1,
    half * 2 - 2,
    Math.round(height * 0.5),
  )

  const bob = Math.round(Math.sin(clock * 0.9 + phase) * 2 * scale)

  if (content) {
    ctx.drawImage(
      content,
      Math.round(x - content.width / 2),
      Math.round(floor - height * 0.5 - content.height / 2) + bob,
    )
  }

  for (let k = 0; k < 3; k++) {
    const rise = (clock * 0.35 + k * 0.33 + phase) % 1
    const wobble = Math.sin(rise * 9 + k + phase) * 1.5

    fillRect(
      ctx,
      tone(WATER.light),
      x + (k - 1) * half * 0.55 + wobble,
      floor - cap - rise * (height - cap * 2 - 1),
      1,
      1,
    )
  }

  fillRect(ctx, tone(WATER.light), x - half + 1, top + cap, half * 2 - 2, 1)
  fillRect(ctx, tone(WATER.glass), x - half, top + cap, 1, height - cap * 2)
  fillRect(ctx, tone(WATER.glass), x - half + 2, top + cap + 3, 1, grow(9, scale))
  fillRect(ctx, tone(WATER.metal), x + half - 1, top + cap, 1, height - cap * 2)

  const rimRows = [top, floor - cap]

  for (const y of rimRows) {
    fillRect(ctx, tone(WATER.metal), x - half - 1, y, half * 2 + 2, cap)
  }

  addGlow(ctx, 'rgba(60,210,220,.28)', x, floor - height / 2, grow(24, scale), 0.7)
}

function drawTanks(ctx: Ctx, art: TerraceArt, stage: StageArt, clock: number, view: Window): void {
  const { floor, scale } = art.terrace
  const tone = (color: string) => fogOf(art.terrace, color, false)

  stage.slots.forEach((x, i) => {
    if (!isVisible(x, view)) {
      return
    }

    if (i % 5 === 3) {
      stand(ctx, art.workers[i % art.workers.length], x, floor)

      if (Math.floor(clock * 1.5 + i) % 3) {
        fillRect(
          ctx,
          '#7ae0b0',
          x + grow(4, scale),
          floor - grow(9, scale),
          grow(2, scale),
          grow(2, scale),
        )
      }

      return
    }

    drawTankWater(ctx, { x, floor, scale, phase: i * 1.7 }, art.agents.bare[1], tone, clock)
  })
}

function drawAssembly(
  ctx: Ctx,
  art: TerraceArt,
  stage: StageArt,
  clock: number,
  view: Window,
): void {
  const { floor, scale } = art.terrace
  const metal = fogOf(art.terrace, '#8a94a0', false)
  const rail = floor - grow(38, scale)

  fillRect(ctx, metal, stage.span.from, rail, stage.span.to - stage.span.from, grow(2, scale))

  stage.slots.forEach((x, i) => {
    if (!isVisible(x, view)) {
      return
    }

    const progress = i / Math.max(1, stage.slots.length - 1)
    const dressed = progress < 0.75 ? art.agents.half : art.agents.suited
    const look = progress < 0.34 ? art.agents.bare : dressed

    fillRect(ctx, metal, x - grow(6, scale), floor - 1, grow(12, scale), 1)
    stand(ctx, look[1], x, floor - 1)

    const reach = (Math.sin(clock * 1.7 + i * 1.9) + 1) / 2
    const handX = x + grow(4, scale) - reach * 3 * scale
    const handY = rail + grow(12, scale) + reach * 9 * scale
    const elbow = { x: x + grow(9, scale), y: rail + grow(8, scale) }

    fillRect(ctx, metal, elbow.x, rail, grow(2, scale), elbow.y - rail)

    for (let t = 0; t <= 6; t++) {
      fillRect(
        ctx,
        metal,
        elbow.x + ((handX - elbow.x) * t) / 6,
        elbow.y + ((handY - elbow.y) * t) / 6,
        grow(2, scale),
        1,
      )
    }

    if (reach > 0.8 && Math.floor(clock * 18) % 2) {
      fillRect(ctx, '#e8f8ff', handX - 1, handY, grow(2, scale), 1)
      addGlow(ctx, 'rgba(130,200,255,.5)', handX, handY, grow(12, scale), 0.8)
    }
  })
}

function drawMarch(ctx: Ctx, art: TerraceArt, stage: StageArt, clock: number, view: Window): void {
  const { terrace, portal } = art
  const { floor, scale } = terrace
  const gap = grow(17, scale)
  const from = stage.span.from
  const inside = portal.left + portal.depth
  const walked = clock * MARCH_SPEED * scale
  const step = Math.floor(clock * 3.2) % 2
  const walker = art.agents.suited[step]

  drawPortalBack(ctx, portal)

  for (let x = from + (walked % gap); x < inside + gap; x += gap) {
    if (!isVisible(x, view)) {
      continue
    }

    ctx.globalAlpha = Math.max(0, Math.min(1, (inside - x) / portal.depth))

    const isLifting = step && scale > 0.5
    const stepLift = isLifting ? 1 : 0

    stand(ctx, walker, x, floor - stepLift)
  }

  ctx.globalAlpha = 1
  drawPortalFront(ctx, portal, terrace)
  drawBooth(ctx, terrace, from, gap, (walker?.height ?? gap) + 4, fogOf(terrace, '#8a94a0', false))
}

export const DRAW_STAGE: Record<StageArt['kind'], DrawStage> = {
  melt: drawMelt,
  smash: drawSmash,
  tanks: drawTanks,
  assembly: drawAssembly,
  march: drawMarch,
}
