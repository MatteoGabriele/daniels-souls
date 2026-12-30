import { noise } from '#engine/math'
import { fillRect } from '#engine/pixel'
import { FLOOR, ROOM, TOP } from './layout'

const SPECKS = 4600
const STRAY_SHARE = 0.5
const STRAY_TIME = 6.5
const SETTLED_PHASE = 1.6
const LAMP = { x: 172, y: 126, reach: 70 }

const POCKETS = [
  { x: -66, spread: 13, start: 0.4, length: 2.2, speed: 21, share: 0.12 },
  { x: -34, spread: 14, start: 1.4, length: 2, speed: 19, share: 0.12 },
  { x: -4, spread: 12, start: 0.3, length: 2.6, speed: 23, share: 0.11 },
  { x: 24, spread: 14, start: 1, length: 1.6, speed: 22, share: 0.12 },
  { x: 66, spread: 9, start: 0.2, length: 2.4, speed: 18, share: 0.11 },
  { x: 104, spread: 12, start: 2.6, length: 1.4, speed: 24, share: 0.12 },
  { x: 138, spread: 13, start: 0.1, length: 3.4, speed: 19, share: 0.13 },
  { x: 172, spread: 16, start: 1.8, length: 2.6, speed: 21, share: 0.15 },
  { x: 206, spread: 10, start: 3.4, length: 1.2, speed: 25, share: 0.11 },
  { x: 246, spread: 14, start: 0.6, length: 2, speed: 20, share: 0.13 },
]

interface Speck {
  x: number
  start: number
  speed: number
  sway: number
  phase: number
  alpha: number
}

const POCKET_TOTAL = POCKETS.reduce((sum, { share }) => sum + share, 0)

/** Adds three random numbers, so that the result is most often near 0. */
function bell(seed: number): number {
  const first = noise(seed)
  const second = noise(seed + 0.31)
  const third = noise(seed + 0.67)

  return first + second + third - 1.5
}

function pocketFor(share: number): (typeof POCKETS)[number] | undefined {
  let sum = 0

  return POCKETS.find((pocket) => (sum += pocket.share) >= share * POCKET_TOTAL)
}

type Pocket = (typeof POCKETS)[number]

function placeOf(pocket: Pocket | undefined, seed: number): number {
  if (pocket) {
    return pocket.x + bell(seed + 3100) * pocket.spread * 1.6
  }

  return ROOM.left + noise(seed + 3900) * (ROOM.right - ROOM.left)
}

const DUST: Speck[] = Array.from({ length: SPECKS }, (_, i) => {
  const seed = i * 7.13
  const isStray = noise(seed + 900) < STRAY_SHARE
  const pocket = isStray ? undefined : pocketFor(noise(seed + 1700))
  const early = noise(seed + 2600)

  let start: number

  if (pocket) {
    start = pocket.start + early * early * pocket.length
  } else {
    start = early * STRAY_TIME
  }

  return {
    x: placeOf(pocket, seed),
    start,
    speed: (pocket?.speed ?? 20) * (0.72 + noise(seed + 4700) * 0.56),
    sway: 0.6 + noise(seed + 5300) * 2.6,
    phase: noise(seed + 6100) * Math.PI * 2,
    alpha: 0.035 + noise(seed + 7300) ** 4 * 0.26,
  }
})

export function drawCeilingDust(ctx: CanvasRenderingContext2D, time: number): void {
  ctx.save()

  for (const speck of DUST) {
    const age = time - speck.start

    if (age < 0) {
      continue
    }

    const y = TOP + age * speck.speed
    const isDown = y >= FLOOR

    if (isDown && speck.phase > SETTLED_PHASE) {
      continue
    }

    const fallen = Math.min(age, (FLOOR - TOP) / speck.speed)

    const x =
      speck.x +
      Math.sin(fallen * 0.8 + speck.phase) * speck.sway +
      Math.sin(fallen * 0.27 + speck.x * 0.05) * 4

    if (x < ROOM.left || x >= ROOM.right) {
      continue
    }

    const light = 0.7 + Math.max(0, 1 - Math.hypot(x - LAMP.x, y - LAMP.y) / LAMP.reach) * 0.7

    const brightness = isDown ? speck.alpha * 0.6 : speck.alpha * light

    ctx.globalAlpha = Math.min(0.4, brightness)

    const speckY = isDown ? FLOOR + Math.floor(speck.phase * 2.4) : y

    fillRect(ctx, '#f0dcb4', x, speckY, 1, 1)
  }

  ctx.restore()
}

export function drawPuff(
  ctx: CanvasRenderingContext2D,
  age: number,
  x: number,
  reach: number,
  floor = FLOOR,
): void {
  if (age < 0 || age > 1.1) {
    return
  }

  ctx.save()

  for (let i = 0; i < 16; i++) {
    const side = noise(i * 3.7 + x) * 2 - 1

    ctx.globalAlpha = (0.12 + noise(i * 5.1 + x) * 0.34) * (1 - age / 1.1)

    const risen = Math.min(1, age * 1.4)
    const lift = Math.sin(risen * Math.PI * 0.8)

    fillRect(
      ctx,
      '#d8c8a8',
      x + side * (reach + age * 9),
      floor - lift * noise(i * 9.3 + x) * 6,
      1,
      1,
    )
  }

  ctx.restore()
}
