import { noise } from '#engine/math'
import { addGlow, fillRect } from '#engine/pixel'
import { ROWS, TILE } from '../constants'
import { CEILING_Y } from './headquarters'
import { OFFICE_LEFT, OFFICE_RIGHT } from './officeRoom'

type Ctx = CanvasRenderingContext2D
export type LightState = 'steady' | 'flicker' | 'dying' | 'broken'

interface OfficeLight {
  x: number
  state: LightState
  seed: number
  dangling: boolean
}

const FLOOR = (ROWS - 2) * TILE
const PITCH = 48
export const WIRE_END = 17

const PATTERN: LightState[] = [
  'steady',
  'broken',
  'flicker',
  'broken',
  'steady',
  'dying',
  'broken',
  'flicker',
  'steady',
  'broken',
  'dying',
]

const CONE = { top: 18, bottom: 64, height: FLOOR - CEILING_Y - 2 }
const TUBE_ON = '#e8f0ff'

const LIGHTS: OfficeLight[] = []

for (let x = OFFICE_LEFT + 20, i = 0; x < OFFICE_RIGHT - 40; x += PITCH, i++) {
  LIGHTS.push({
    x,
    state: PATTERN[i % PATTERN.length] ?? 'broken',
    seed: i * 17,
    dangling: i % 2 === 0,
  })
}

export const STEADY_LIGHTS = LIGHTS.filter((light) => light.state === 'steady').map(
  (light) => light.x,
)

let coneCache: HTMLCanvasElement | null = null

function coneImage(): HTMLCanvasElement {
  if (coneCache) {
    return coneCache
  }

  const canvas = document.createElement('canvas')

  canvas.width = CONE.bottom
  canvas.height = CONE.height

  const ctx = canvas.getContext('2d')

  if (ctx) {
    for (let y = 0; y < CONE.height; y++) {
      const t = y / CONE.height
      const width = Math.round(CONE.top + (CONE.bottom - CONE.top) * t)

      ctx.fillStyle = `rgba(140,165,215,${(0.09 * (1 - t) ** 1.5).toFixed(3)})`
      ctx.fillRect(Math.round((CONE.bottom - width) / 2), y, width, 1)
    }
  }

  coneCache = canvas

  return canvas
}

export function drawLightFixtures(ctx: Ctx): void {
  for (const light of LIGHTS) {
    if (light.state === 'broken') {
      drawBrokenFixture(ctx, light.x, light.dangling)
    } else {
      const tubeColor = light.state === 'steady' ? TUBE_ON : '#5a6070'

      drawFixture(ctx, light.x, tubeColor)
    }
  }
}

function drawFixture(ctx: Ctx, x: number, tube: string): void {
  fillRect(ctx, '#3a3e48', x + 2, CEILING_Y, 1, 3)
  fillRect(ctx, '#3a3e48', x + 15, CEILING_Y, 1, 3)
  fillRect(ctx, '#2a2e38', x - 1, CEILING_Y + 3, 20, 2)
  fillRect(ctx, tube, x, CEILING_Y + 4, 18, 1)
}

export function drawBrokenFixture(ctx: Ctx, x: number, dangling: boolean): void {
  fillRect(ctx, '#3a3e48', x + 2, CEILING_Y, 1, 3)

  if (!dangling) {
    fillRect(ctx, '#3a3e48', x + 15, CEILING_Y, 1, 3)
    fillRect(ctx, '#2a2e38', x - 1, CEILING_Y + 3, 20, 2)
    fillRect(ctx, '#3a3e48', x + 3, CEILING_Y + 4, 4, 1)
    fillRect(ctx, '#3a3e48', x + 12, CEILING_Y + 4, 3, 1)

    return
  }

  for (let k = 0; k < 18; k++) {
    const drop = Math.floor(k / 2)

    fillRect(ctx, '#2a2e38', x + k, CEILING_Y + 3 + drop, 1, 2)
    fillRect(ctx, '#3a3e48', x + k, CEILING_Y + 4 + drop, 1, 1)
  }

  fillRect(ctx, '#14161c', x + 15, CEILING_Y, 1, 4)
  fillRect(ctx, '#14161c', x + 16, CEILING_Y + 4, 1, 5)
}

export function isLampOn(state: LightState, seed: number, clock: number): boolean {
  const beat = noise(Math.floor(clock * 9) + seed * 3)

  if (state === 'steady') {
    return true
  }

  if (state === 'flicker') {
    if (noise(Math.floor(clock * 0.4) + seed) > 0.85) {
      return beat > 0.4
    }

    return true
  }

  if (state === 'dying') {
    return noise(Math.floor(clock * 0.3) + seed) > 0.88 && beat > 0.5
  }

  return false
}

export function drawOfficeLights(ctx: Ctx, clock: number): void {
  const cone = coneImage()

  for (const light of LIGHTS) {
    const center = light.x + 9

    if (light.dangling && light.state === 'broken') {
      drawSparks(ctx, light, clock)
    }

    if (light.state === 'broken') {
      continue
    }

    if (!isLampOn(light.state, light.seed, clock)) {
      continue
    }

    if (light.state !== 'steady') {
      fillRect(ctx, TUBE_ON, light.x, CEILING_Y + 4, 18, 1)
    }

    ctx.globalCompositeOperation = 'lighter'
    ctx.drawImage(cone, center - CONE.bottom / 2, CEILING_Y + 5)
    ctx.globalCompositeOperation = 'source-over'
    addGlow(ctx, 'rgba(170,200,255,.3)', center, CEILING_Y + 6, 16, 0.5)

    if (light.state !== 'steady') {
      addGlow(ctx, 'rgba(120,150,210,.25)', center, FLOOR - 4, 34, 0.7)
    }
  }
}

function drawSparks(ctx: Ctx, light: OfficeLight, clock: number): void {
  const burst = Math.floor(clock * 6)

  if (noise(burst + light.seed) < 0.9) {
    return
  }

  const age = clock * 6 - burst
  const x = light.x + WIRE_END
  const y = CEILING_Y + 12

  for (let k = 0; k < 3; k++) {
    const drift = noise(burst * 7 + k) * 6 - 3

    const sparkColor = k ? '#ffd860' : '#ffffff'

    fillRect(ctx, sparkColor, x + drift * age, y + age * (6 + k * 4), 1, 1)
  }

  addGlow(ctx, 'rgba(255,220,120,.6)', x, y, 8, 1 - age)
}
