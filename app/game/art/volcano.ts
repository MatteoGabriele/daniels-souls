import { seededRandom } from '#engine/math'
import { addGlow, fillEllipse, fillRect } from '#engine/pixel'
import { WORLD_HEIGHT } from '../constants'
import { createCanvas, HORIZON } from './backdrop'
import { viewport } from '../viewport'

type Ctx = CanvasRenderingContext2D

interface Stream {
  points: { x: number; y: number }[]
  delay: number
}

const WIDTH = 200
const CENTER = WIDTH / 2
const HEIGHT = 84
const CRATER = 7
const SLOPE = 1.05
const WORLD_X = 643
const PARALLAX = 0.12
const ROCK = { lit: '#22141e', shadow: '#130b14', ash: '#2c1a24', rim: '#4a1a1a' }
const FLOW_SPEED = 2
const FLOW_COOLS = 24
const FOUNTAIN_COUNT = 30
const ASH_COUNT = 14
const MOLTEN = ['#ffe08a', '#ffb040', '#ff7a2a']
const COOLING = ['#d8461a', '#a02a14', '#5a1a12']

const TOP = HORIZON - HEIGHT
const crater = { x: CENTER, y: TOP + 2 }

function ridgeNoise(dx: number): number {
  return Math.sin(dx * 0.37 + 2) * 1.4 + Math.sin(dx * 1.3 + 5) * 0.7
}

function heightAt(dx: number): number {
  const distance = Math.abs(dx)

  if (distance <= CRATER) {
    return HEIGHT - 3 + Math.round((distance / CRATER) ** 2 * 3)
  }

  return Math.round(
    HEIGHT - (distance - CRATER) * SLOPE + ridgeNoise(dx) * Math.min(1, (distance - CRATER) / 8),
  )
}

export function bakeVolcano(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(WIDTH, WORLD_HEIGHT)
  const random = seededRandom(23)

  for (let dx = -CENTER; dx < CENTER; dx++) {
    const height = heightAt(dx)

    if (height <= 0) {
      continue
    }

    const x = CENTER + dx
    const top = HORIZON - height

    const rockColor = dx > 1 ? ROCK.lit : ROCK.shadow

    fillRect(ctx, rockColor, x, top, 1, height)

    if (Math.abs(dx) <= CRATER + 2) {
      fillRect(ctx, ROCK.rim, x, top, 1, 1)
    }

    if (random() > 0.6) {
      fillRect(ctx, ROCK.ash, x, top + 2 + random() * height * 0.7, 1, 1)
    }

    if (dx > 1 && height > 10) {
      fillRect(ctx, '#2a1620', x, top, 1, 1)
    }
  }

  return canvas
}

function buildStreams(): Stream[] {
  const random = seededRandom(31)

  const streams = Array.from({ length: 6 }, (_, i) => {
    const side = i % 2 ? 1 : -1
    const drift = 0.25 + random() * 0.55
    const wobble = random() * 6
    let x = crater.x + side * (2 + random() * 4)
    const points: { x: number; y: number }[] = []

    for (let y = crater.y + 1; y < HORIZON - 2; y++) {
      x += side * drift + Math.sin(y * 0.4 + wobble) * 0.35
      points.push({ x: Math.round(x), y })
    }

    return { points, delay: i * 3 + random() * 2 }
  })

  return streams
}

const STREAMS = buildStreams()

const ASH = Array.from({ length: ASH_COUNT }, (_, i) => ({
  x: (i * 53) % 320,
  speed: 4 + (i % 4) * 2,
  phase: i * 0.37,
}))

function volcanoScreenX(viewX: number): number {
  return Math.round(WORLD_X - viewX * PARALLAX - CENTER)
}

export function drawVolcano(
  ctx: Ctx,
  image: HTMLCanvasElement,
  viewX: number,
  viewY: number,
  clock: number,
  age: number | null,
): void {
  const left = volcanoScreenX(viewX)

  ctx.drawImage(image, 0, viewY, WIDTH, WORLD_HEIGHT - viewY, left, 0, WIDTH, WORLD_HEIGHT - viewY)
  ctx.save()
  ctx.translate(left, -viewY)

  if (age === null) {
    drawSleeping(ctx, clock)
  } else {
    drawEruption(ctx, clock, age)
  }

  ctx.restore()

  if (age !== null) {
    drawAsh(ctx, clock, age)
  }
}

function drawSleeping(ctx: Ctx, clock: number): void {
  addGlow(ctx, 'rgba(255,80,40,.35)', crater.x, crater.y, 10, 0.4 + Math.sin(clock * 1.3) * 0.1)
  drawPlume(ctx, clock, 3, 0.3)
}

function drawEruption(ctx: Ctx, clock: number, age: number): void {
  const blast = Math.max(0, 1 - age / 4)

  if (age < 0.8) {
    addGlow(ctx, 'rgba(255,220,160,.8)', crater.x, crater.y, 70, 1 - age / 0.8)
  }

  addGlow(
    ctx,
    'rgba(255,110,40,.55)',
    crater.x,
    crater.y - 4,
    34 + blast * 20,
    0.55 + Math.sin(clock * 3) * 0.08,
  )

  drawPlume(ctx, clock, 10, 0.7 + blast * 0.3)

  for (const stream of STREAMS) {
    drawStream(ctx, stream, age)
  }

  drawVent(ctx, clock)
  drawFountain(ctx, clock, 1 + blast * 1.4)
}

function drawPlume(ctx: Ctx, clock: number, count: number, strength: number): void {
  for (let i = 0; i < count; i++) {
    const rise = (clock * 0.06 + i / count) % 1
    const size = 2 + rise * 12

    ctx.globalAlpha = strength * (1 - rise) * 0.8

    const color = rise < 0.25 ? '#5a2422' : '#2e1e2a'

    fillEllipse(
      ctx,
      crater.x + rise * 46 + Math.sin(clock * 0.7 + i) * 3,
      crater.y - 4 - rise * 60,
      size,
      size * 0.7,
      color,
    )
  }

  ctx.globalAlpha = 1
}

/** Returns the color of the lava. The head of the stream is the hottest part. */
function lavaColor(fromHead: number, cooled: number): string | undefined {
  if (fromHead <= 2) {
    return MOLTEN[0]
  }

  if (fromHead <= 6) {
    return MOLTEN[1]
  }

  if (cooled < 0.3) {
    return MOLTEN[2]
  }

  return COOLING[Math.min(2, Math.floor((cooled - 0.3) * 4))]
}

function drawStream(ctx: Ctx, stream: Stream, age: number): void {
  const flowing = (age - stream.delay) * FLOW_SPEED

  if (flowing <= 0) {
    return
  }

  const length = Math.min(stream.points.length, Math.floor(flowing))

  for (let i = 0; i < length; i++) {
    const point = stream.points[i]

    if (!point) {
      continue
    }

    const reached = stream.delay + i / FLOW_SPEED
    const cooled = Math.min(1, (age - reached) / FLOW_COOLS)
    const color = lavaColor(length - i, cooled)
    const streamWidth = i < 20 ? 3 : 2

    fillRect(ctx, color ?? '#ff7a2a', point.x, point.y, streamWidth, 1)

    if (i % 10 === 5 && cooled < 0.5) {
      addGlow(ctx, 'rgba(255,110,40,.4)', point.x, point.y, 5, 0.5)
    }
  }

  const tip = stream.points[length - 1]

  if (tip) {
    addGlow(ctx, 'rgba(255,140,50,.5)', tip.x, tip.y, 6, 0.7)
  }
}

function drawVent(ctx: Ctx, clock: number): void {
  const slowWave = Math.sin(clock * 5) * 1.5
  const fastWave = Math.sin(clock * 13) * 0.8
  const surge = Math.round(2 + slowWave + fastWave)

  fillRect(ctx, MOLTEN[2] ?? '#ff7a2a', crater.x - 4, crater.y - surge + 1, 9, surge + 1)
  fillRect(ctx, MOLTEN[1] ?? '#ffb040', crater.x - 2, crater.y - surge - 1, 5, surge + 1)
  fillRect(ctx, MOLTEN[0] ?? '#ffe08a', crater.x - 1, crater.y - surge - 2, 3, 2)
}

function drawFountain(ctx: Ctx, clock: number, power: number): void {
  for (let i = 0; i < FOUNTAIN_COUNT; i++) {
    const period = 1.1 + (i % 5) * 0.18
    const t = ((clock + i * 0.61) % period) / period
    const vx = (((i * 7) % 11) - 5) * 4.5
    const vy = (40 + (i % 5) * 9) * power
    const time = t * period
    const x = crater.x + vx * time
    const y = crater.y - vy * time + 60 * time * time

    if (y > crater.y + 2) {
      continue
    }

    ctx.globalAlpha = 1 - t * 0.6

    const size = i % 3 ? 1 : 2

    fillRect(ctx, MOLTEN[i % MOLTEN.length] ?? '#ffb040', x, y, size, size)
  }

  ctx.globalAlpha = 1
}

function drawAsh(ctx: Ctx, clock: number, age: number): void {
  const fade = Math.min(1, age / 3)

  for (const flake of ASH) {
    const y = (clock * flake.speed + flake.phase * 120) % 150
    const along = flake.x - clock * flake.speed * 0.6
    const x = ((along % viewport.width) + viewport.width) % viewport.width

    ctx.globalAlpha = fade * 0.6

    const isCold = Boolean(Math.floor(clock * 4 + flake.phase * 10) % 3)
    const ashColor = isCold ? '#8a6a6a' : '#ff9a4a'

    fillRect(ctx, ashColor, x, y, 1, 1)
  }

  ctx.globalAlpha = 1
}
