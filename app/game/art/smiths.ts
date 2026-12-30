import {
  addGlow,
  drawSprite,
  fillEllipse,
  fillRect,
  type Palette,
  type SpriteRows,
} from '#engine/pixel'
import { FORGE, HAMMER, hammerPhase } from '../forge'
import { ANVIL_TOP, BELLOWS, HEARTH } from './forgeShop'

type Ctx = CanvasRenderingContext2D

interface Point {
  x: number
  y: number
}

const SMITH: SpriteRows = [
  '...HHHH...',
  '..HHHHHH..',
  '..GGGGgg..',
  '..Hsssss..',
  '..Hsssse..',
  '...sssss..',
  '....sss...',
  '..ccaacc..',
  '.cccAAccc.',
  '.cccAAccc.',
  '.ccAAAAcc.',
  '..cAAAAc..',
  '..cAAAAc..',
  '..AAAAAA..',
  '..AAAAAA..',
  '..pp..pp..',
  '..pp..pp..',
  '..bbb.bbb.',
]

const BASE: Palette = {
  G: '#1a1a20',
  g: '#ffb860',
  s: '#d8a07a',
  e: '#1a1214',
  A: '#7a4a2a',
  a: '#4a2e18',
  p: '#2a2a34',
  b: '#1a1418',
}

const HAMMER_SMITH: Palette = { ...BASE, H: '#2a1a14', c: '#2a5a6a' }
const BELLOWS_SMITH: Palette = { ...BASE, H: '#c8a060', c: '#6a2a3a' }

const STRIKE_ANGLE = -0.5
const RAISE_ANGLE = -1.9
const ARM = 5
const HANDLE = 5
const PUMP_TIME = 1.3
const SPARK_COUNT = 10
const SPARK_LIFE = 0.35
const HOT = ['#ffffff', '#ffe08a', '#ffb040']
const FIRE = ['#ffd060', '#ff8a2a', '#d0401a']

const plot = (ctx: Ctx, color: string, x: number, y: number) => fillRect(ctx, color, x, y, 1, 1)
const easeOut = (t: number) => 1 - (1 - t) ** 3

function drawLine(ctx: Ctx, from: Point, to: Point, color: (t: number) => string): void {
  const steps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) * 2)

  for (let i = 0; i <= steps; i++) {
    const t = steps ? i / steps : 0

    plot(ctx, color(t), from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t)
  }
}

export function drawForgeLife(ctx: Ctx, clock: number): void {
  const pump = (1 - Math.cos((clock / PUMP_TIME) * Math.PI * 2)) / 2

  drawFire(ctx, clock, pump)
  drawBellows(ctx, pump)
  drawHammerSmith(ctx, clock)
  drawBellowsSmith(ctx, pump)
  drawSparks(ctx, clock)
}

function drawFire(ctx: Ctx, clock: number, pump: number): void {
  const { left, right, top } = HEARTH

  addGlow(
    ctx,
    'rgba(255,130,40,.5)',
    FORGE.hearthX,
    top - 4,
    22 + Math.round(pump * 6),
    0.4 + pump * 0.25,
  )

  for (let x = left + 1; x < right - 1; x++) {
    const heat = Math.sin(x * 1.7 + clock * 9) + Math.sin(x * 0.6 - clock * 5)

    const coolerFire = heat > -0.6 ? 1 : 2
    const fire = heat > 0.8 ? 0 : coolerFire

    plot(ctx, FIRE[fire] ?? '#ff8a2a', x, top - 2)

    const flame = Math.round((Math.sin(x * 0.9 + clock * 11) + 1) * (1 + pump * 1.5))

    if (x % 2 === 0 && flame > 0) {
      let flameColor: string

      if (flame > 2) {
        flameColor = FIRE[1] ?? '#ff8a2a'
      } else {
        flameColor = FIRE[0] ?? '#ffd060'
      }

      fillRect(ctx, flameColor, x, top - 2 - flame, 1, flame)
    }
  }
}

function drawBellows(ctx: Ctx, pump: number): void {
  const { left, right, bottom } = BELLOWS
  const handleY = bottom - 8 + Math.round(pump * 6)

  for (let x = left; x <= right; x++) {
    const t = (x - left) / (right - left)
    const top = Math.round(bottom - 1 + (handleY - bottom + 1) * t)

    const foldColor = (x - left) % 4 ? '#7a4a2a' : '#5a321c'

    fillRect(ctx, foldColor, x, top + 1, 1, bottom - top - 1)
    plot(ctx, '#4a2e18', x, top)
  }

  fillRect(ctx, '#4a2e18', right, handleY, 4, 1)
}

function drawSmith(ctx: Ctx, x: number, facing: number, palette: Palette): void {
  fillEllipse(ctx, x, FORGE.floor, 5, 1, 'rgba(0,0,0,.35)')
  drawSprite(ctx, SMITH, palette, x - 5, FORGE.floor - SMITH.length, facing < 0)
}

function drawArm(ctx: Ctx, shoulder: Point, hand: Point, palette: Palette): void {
  drawLine(ctx, shoulder, hand, (t) => {
    if (t < 0.4) {
      return palette.c ?? '#000'
    }

    return palette.s ?? '#fff'
  })
}

function hammerAngle(phase: number): number {
  const raiseEnd = HAMMER.strike - 0.07

  if (phase < raiseEnd) {
    return STRIKE_ANGLE + (RAISE_ANGLE - STRIKE_ANGLE) * easeOut(phase / raiseEnd)
  }

  if (phase < HAMMER.strike) {
    return RAISE_ANGLE + (STRIKE_ANGLE - RAISE_ANGLE) * ((phase - raiseEnd) / 0.07) ** 2
  }

  return STRIKE_ANGLE - Math.sin(((phase - HAMMER.strike) / (1 - HAMMER.strike)) * Math.PI) * 0.12
}

function drawHammerSmith(ctx: Ctx, clock: number): void {
  const x = FORGE.hammerX
  const shoulderY = FORGE.floor - 10
  const phase = hammerPhase(clock)
  const hasStruck = phase >= HAMMER.strike
  const sinceStrike = hasStruck ? (phase - HAMMER.strike) * HAMMER.period : 1
  const coolerIngot = sinceStrike < 0.4 ? HOT[1] : HOT[2]
  const ingot = sinceStrike < 0.15 ? HOT[0] : coolerIngot

  fillRect(ctx, ingot ?? '#ffb040', FORGE.anvilX - 3, ANVIL_TOP - 1, 6, 1)
  addGlow(ctx, 'rgba(255,170,60,.5)', FORGE.anvilX, ANVIL_TOP - 1, 8, 0.6)

  const back: Point = { x: x - 2, y: shoulderY }
  const tongHand: Point = { x: x + 4, y: shoulderY + 2 }

  drawArm(ctx, back, tongHand, HAMMER_SMITH)
  drawLine(ctx, tongHand, { x: FORGE.anvilX - 3, y: ANVIL_TOP - 1 }, () => '#5a5e6a')
  drawSmith(ctx, x, 1, HAMMER_SMITH)

  const angle = hammerAngle(phase)
  const dir: Point = { x: Math.cos(angle), y: Math.sin(angle) }
  const shoulder: Point = { x: x + 2, y: shoulderY }
  const hand: Point = { x: shoulder.x + dir.x * ARM, y: shoulder.y + dir.y * ARM }
  const head: Point = { x: hand.x + dir.x * HANDLE, y: hand.y + dir.y * HANDLE }

  drawLine(ctx, hand, head, () => '#8a5a30')
  fillRect(ctx, '#5a5e6a', Math.round(head.x) - 1, Math.round(head.y) - 1, 3, 3)
  plot(ctx, '#8a8e9a', Math.round(head.x) - 1, Math.round(head.y) - 1)
  drawArm(ctx, shoulder, hand, HAMMER_SMITH)
}

function drawBellowsSmith(ctx: Ctx, pump: number): void {
  const x = BELLOWS.right + 7
  const shoulderY = FORGE.floor - 10
  const handle: Point = { x: BELLOWS.right + 3, y: BELLOWS.bottom - 8 + Math.round(pump * 6) }

  drawArm(ctx, { x: x + 2, y: shoulderY }, { x: handle.x + 1, y: handle.y }, BELLOWS_SMITH)
  drawSmith(ctx, x, -1, BELLOWS_SMITH)
  drawArm(ctx, { x: x - 2, y: shoulderY }, handle, BELLOWS_SMITH)
}

function drawSparks(ctx: Ctx, clock: number): void {
  const phase = hammerPhase(clock)

  if (phase < HAMMER.strike) {
    return
  }

  const age = (phase - HAMMER.strike) * HAMMER.period

  if (age > SPARK_LIFE) {
    return
  }

  const strike = Math.floor(clock / HAMMER.period)

  for (let i = 0; i < SPARK_COUNT; i++) {
    const place = ((i * 7 + strike * 3) % SPARK_COUNT) / SPARK_COUNT
    const angle = -Math.PI / 2 + (place - 0.5) * 2.6
    const speed = 50 + ((i * 13 + strike) % 5) * 14
    const x = FORGE.anvilX + Math.cos(angle) * speed * age
    const fall = 260 * age * age
    const y = ANVIL_TOP - 2 + Math.sin(angle) * speed * age + fall

    let sparkColor: string

    if (age < 0.12) {
      sparkColor = '#ffffff'
    } else {
      sparkColor = HOT[1 + (i % 2)] ?? '#ffe08a'
    }

    plot(ctx, sparkColor, x, y)
  }
}
