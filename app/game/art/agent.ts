import {
  addGlow,
  drawSprite,
  fillEllipse,
  fillRect,
  type Palette,
  type SpriteRows,
} from '#engine/pixel'
import type { SuitModel } from '../agentModels'
import { MODEL_LOOKS, type FightStyle, type ModelLook } from './agentModels'

type Ctx = CanvasRenderingContext2D

export interface Point {
  x: number
  y: number
}

const LEGS = {
  stand: ['...pp.pp..', '...pp.pp..', '...pp.pp..', '..bbb.bbb.'],
  step: ['...pp.pp..', '..pp...pp.', '.pp.....pp', '.bb.....bb'],
} satisfies Record<string, SpriteRows>

const LEG_COLORS: Palette = { p: '#16181e', b: '#060608' }
const LEG_FLASH: Palette = { p: '#ffffff', b: '#ffffff' }
const LEG_OUTLINE: Palette = { p: '#140c10', b: '#140c10' }
const BODY_HEIGHT = MODEL_LOOKS.autocompleter.body.length
const SKIN = '#d8a888'
const BACK_SLEEVE = '#3a3f4a'
const STREAK = '#e6edf5'
const CODE = { head: '#c8ffd8', body: '#3aff7a', tail: '#1a8a3a' }

export type AgentPose = 'calm' | 'guard' | 'raise' | 'strike' | 'low' | 'flail'

export interface AgentLook {
  x: number
  y: number
  facing: number
  stepping: boolean
  pose: AgentPose
  angry: boolean
  flash: boolean
  rise: number
  strikeT: number
  model: SuitModel
  time: number
}

export interface Reach {
  angle: number
  length: number
}

export interface ArmPair {
  front: Reach
  back: Reach
}

const HEIGHT = BODY_HEIGHT + LEGS.stand.length
const FLURRY_RATE = 22
const GUARD: ArmPair = { front: { angle: -0.6, length: 5 }, back: { angle: -0.3, length: 4 } }
const CALM: ArmPair = { front: { angle: 1.45, length: 6 }, back: { angle: 1.5, length: 6 } }
const LOW: ArmPair = { front: { angle: 1.1, length: 5 }, back: { angle: 1.25, length: 5 } }
const HAMMER_UP = -1.9
const FLAIL_RATE = 11
const HAMMER_DOWN = 0.7

const RAISE: Record<FightStyle, ArmPair> = {
  jab: { front: { angle: 2.9, length: 4 }, back: GUARD.front },
  flurry: { front: { angle: 2.9, length: 4 }, back: { angle: 2.8, length: 3 } },
  hammer: { front: { angle: HAMMER_UP, length: 6 }, back: GUARD.back },
}

export const direction = (facing: number, angle: number): Point => ({
  x: facing * Math.cos(angle),
  y: Math.sin(angle),
})

export const reachOut = (shoulder: Point, facing: number, reach: Reach): Point => {
  const way = direction(facing, reach.angle)

  return { x: shoulder.x + way.x * reach.length, y: shoulder.y + way.y * reach.length }
}

export function line(ctx: Ctx, from: Point, to: Point, color: string): void {
  const length = Math.hypot(to.x - from.x, to.y - from.y)

  for (let s = 0; s <= length; s += 0.5) {
    const t = length ? s / length : 0

    fillRect(ctx, color, from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t, 1, 1)
  }
}

export function drawAgent(ctx: Ctx, look: AgentLook): void {
  if (look.rise < 1) {
    drawCodeRain(ctx, look.x, look.y, look.time, 1 - look.rise * 0.5)
  }

  if (look.rise <= 0) {
    return
  }

  if (look.rise >= 1) {
    drawStandingAgent(ctx, look)

    return
  }

  const shake = Math.floor(look.rise * 30) % 2 ? 1 : -1
  const edge = Math.round(look.y - (HEIGHT + 2) * look.rise)

  ctx.save()
  ctx.beginPath()
  ctx.rect(look.x - 30, edge, 60, look.y - edge + 2)
  ctx.clip()
  drawStandingAgent(ctx, { ...look, x: look.x + shake })
  ctx.restore()
  fillRect(ctx, CODE.head, look.x - 5, edge, 10, 1)
}

function drawStandingAgent(ctx: Ctx, look: AgentLook): void {
  const model = MODEL_LOOKS[look.model]
  const flip = look.facing < 0
  const left = Math.round(look.x - (model.body[0]?.length ?? 0) / 2)
  const top = look.y - HEIGHT
  const legs = look.stepping ? LEGS.step : LEGS.stand
  const moodPalette = look.angry ? model.angry : model.calm
  const palette = look.flash ? model.flash : moodPalette

  for (const [dx, dy] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ] as const) {
    drawSprite(ctx, model.body, model.outline, left + dx, top + dy, flip)
    drawSprite(ctx, legs, LEG_OUTLINE, left + dx, top + BODY_HEIGHT + dy, flip)
  }

  const arms = armsFor(look, model.style)
  const backShoulder: Point = { x: look.x - look.facing * 2, y: top + 7 }
  const frontShoulder: Point = { x: look.x + look.facing * 2, y: top + 7 }

  const backSleeve = look.flash ? '#ffffff' : BACK_SLEEVE

  drawArm(ctx, backShoulder, reachOut(backShoulder, look.facing, arms.back), backSleeve)

  drawSprite(ctx, model.body, palette, left, top, flip)

  const legColors = look.flash ? LEG_FLASH : LEG_COLORS

  drawSprite(ctx, legs, legColors, left, top + BODY_HEIGHT, flip)

  const fist = reachOut(frontShoulder, look.facing, arms.front)

  if (look.pose === 'strike') {
    drawStrikeTrail(ctx, look, model, frontShoulder, fist)
  }

  const frontSleeve = look.flash ? '#ffffff' : model.sleeve

  drawArm(ctx, frontShoulder, fist, frontSleeve)
}

function armsFor(look: AgentLook, style: FightStyle): ArmPair {
  if (look.pose === 'calm') {
    return CALM
  }

  if (look.pose === 'low') {
    return LOW
  }

  if (look.pose === 'raise') {
    return RAISE[style]
  }

  if (look.pose === 'guard') {
    return GUARD
  }

  if (look.pose === 'flail') {
    return flailing(look.time, 6)
  }

  if (style === 'hammer') {
    const t = Math.min(1, look.strikeT)

    return {
      front: { angle: HAMMER_UP + (HAMMER_DOWN - HAMMER_UP) * t, length: 7 },
      back: GUARD.back,
    }
  }

  if (style === 'flurry') {
    const left = Math.floor(look.time * FLURRY_RATE) % 2 === 0
    const out = (aim: number): Reach => ({ angle: aim, length: 8 })
    const back = (aim: number): Reach => ({ angle: aim, length: 3 })

    if (left) {
      return { front: out(-0.1), back: back(2.8) }
    }

    return { front: back(2.9), back: out(0.1) }
  }

  return { front: { angle: 0, length: 8 }, back: GUARD.back }
}

export function flailing(time: number, length: number): ArmPair {
  const swing = Math.sin(time * FLAIL_RATE) * 0.6

  return {
    front: { angle: -0.7 + swing, length: length + 1 },
    back: { angle: -2.4 - swing, length },
  }
}

function drawArm(ctx: Ctx, shoulder: Point, fist: Point, sleeve: string): void {
  line(ctx, shoulder, fist, sleeve)
  fillRect(ctx, '#140c10', fist.x - 1.5, fist.y - 1.5, 3, 3)
  fillRect(ctx, SKIN, fist.x - 1, fist.y - 1, 2, 2)
}

function drawStrikeTrail(
  ctx: Ctx,
  look: AgentLook,
  model: ModelLook,
  shoulder: Point,
  fist: Point,
): void {
  const strength = 1 - Math.min(1, look.strikeT) * 0.6

  ctx.globalCompositeOperation = 'lighter'

  if (model.style === 'hammer') {
    const samples = 16

    for (let k = 0; k <= samples; k++) {
      const t = (k / samples) * Math.min(1, look.strikeT)
      const ray = direction(look.facing, HAMMER_UP + (HAMMER_DOWN - HAMMER_UP) * t)

      ctx.globalAlpha = strength * (k / samples) ** 2 * 0.45

      for (let r = 6; r <= 8; r++) {
        fillRect(ctx, STREAK, shoulder.x + ray.x * r, shoulder.y + ray.y * r, 1, 1)
      }
    }
  } else {
    for (let i = 1; i <= 3; i++) {
      ctx.globalAlpha = strength * (0.7 - i * 0.18)
      fillRect(ctx, STREAK, fist.x - look.facing * (2 + i * 3), fist.y - 2 + i, 3, 1)
    }
  }

  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
}

function drawCodeRain(ctx: Ctx, x: number, floor: number, time: number, strength: number): void {
  fillEllipse(ctx, x, floor, 6, 1, 'rgba(58,255,122,.25)')
  ctx.globalAlpha = 0.55 * strength

  for (let column = 0; column < 4; column++) {
    const fall = (time * (0.8 + column * 0.23) + column * 0.37) % 1
    const headY = floor - HEIGHT + fall * HEIGHT
    const colX = x - 4 + column * 3

    fillRect(ctx, CODE.head, colX, headY, 1, 1)
    fillRect(ctx, CODE.body, colX, headY - 2, 1, 2)
    fillRect(ctx, CODE.tail, colX, headY - 5, 1, 2)
  }

  ctx.globalAlpha = 1
}

export function agentEyeGlow(ctx: Ctx, look: { x: number; y: number; facing: number }): void {
  addGlow(ctx, 'rgba(255,40,40,.7)', look.x + look.facing * 2, look.y - HEIGHT + 3.5, 6)
}
