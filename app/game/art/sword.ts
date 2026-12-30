import {
  addGlow,
  drawSprite,
  fillEllipse,
  fillRect,
  type Palette,
  type SpriteRows,
} from '#engine/pixel'
import { attackProgress, FOLLOW_END, SWORD } from '../attacks'
import type { Attack, Player } from '../entities'
import type { SwordDrop } from '../state'

const SLEEVE_LENGTH = 2

type Ctx = CanvasRenderingContext2D

interface Point {
  x: number
  y: number
}

interface Hold {
  arm: number
  blade: number
}

interface Swing {
  wind: Hold
  strike: Hold
  follow: Hold
}

interface Stance {
  hold: Hold
  smear: { from: number; strength: number } | null
  glint: number
}

export interface SwordPose {
  from: keyof typeof HOLDS
  to: keyof typeof HOLDS
  amount: number
}

const GRIP = 4
const BLADE = 22
const GUARD_WIDTH = 3
const ARM_LENGTH = 3
const SHOULDER_HEIGHT = 8.5
const BURIED = 6
const REACH = 3 + BLADE
const MAX_TRAIL = 2.4

const STEEL = {
  edge: '#aeb6ca',
  fuller: '#fff0b8',
  tip: '#ffffff',
  guard: '#f2b632',
  guardShade: '#8a5a14',
  grip: '#4a2a18',
  pommel: '#ffd84a',
}

const GUARD: Hold = { arm: 0.9, blade: -1.15 }
const RAISED: Hold = { arm: -1.65, blade: -1.57 }

const HOLDS = { guard: GUARD, raised: RAISED, aimed: { arm: 0, blade: 0.12 } } satisfies Record<
  string,
  Hold
>

const SWINGS: Swing[] = [
  {
    wind: { arm: -1.5, blade: -2.7 },
    strike: { arm: 0.6, blade: 0.85 },
    follow: { arm: 1.1, blade: 1.45 },
  },
  {
    wind: { arm: 1.3, blade: 2.3 },
    strike: { arm: -0.9, blade: -1.35 },
    follow: { arm: -1.2, blade: -1.9 },
  },
  {
    wind: { arm: -1.85, blade: -2.55 },
    strike: { arm: 0.5, blade: 0.25 },
    follow: { arm: 0.55, blade: 0.3 },
  },
]

const lerp = (from: number, to: number, t: number) => from + (to - from) * t

const mix = (from: Hold, to: Hold, t: number): Hold => ({
  arm: lerp(from.arm, to.arm, t),
  blade: lerp(from.blade, to.blade, t),
})

const easeInOut = (t: number) => t * t * (3 - 2 * t)
const easeOut = (t: number) => 1 - (1 - t) ** 3

const direction = (facing: number, angle: number): Point => ({
  x: facing * Math.cos(angle),
  y: Math.sin(angle),
})

const plot = (ctx: Ctx, color: string, x: number, y: number) => fillRect(ctx, color, x, y, 1, 1)

function swingStance(attack: Attack, swing: Swing): Stance {
  const t = attackProgress(attack)
  const { strikeFrom, strikeTo } = SWORD

  if (t < strikeFrom) {
    const windT = t / strikeFrom

    return {
      hold: mix(GUARD, swing.wind, easeInOut(windT)),
      smear: null,
      glint: Math.max(0, (windT - 0.7) / 0.3),
    }
  }

  if (t < strikeTo) {
    const strikeT = easeOut((t - strikeFrom) / (strikeTo - strikeFrom))

    return {
      hold: mix(swing.wind, swing.strike, strikeT),
      smear: { from: swing.wind.blade, strength: 1 },
      glint: 0,
    }
  }

  if (t < FOLLOW_END) {
    const followT = (t - strikeTo) / (FOLLOW_END - strikeTo)

    return {
      hold: mix(swing.strike, swing.follow, easeOut(followT)),
      smear: { from: swing.wind.blade, strength: 1 - followT },
      glint: 0,
    }
  }

  return {
    hold: mix(swing.follow, GUARD, easeInOut((t - FOLLOW_END) / (1 - FOLLOW_END))),
    smear: null,
    glint: 0,
  }
}

function currentStance(player: Player, clock: number): Stance {
  const swing = player.attack ? SWINGS[player.attack.combo] : undefined

  if (player.attack && swing) {
    return swingStance(player.attack, swing)
  }

  if (player.brandish > 0) {
    return { hold: RAISED, smear: null, glint: (clock * 1.5) % 1 }
  }

  return {
    hold: { arm: GUARD.arm, blade: GUARD.blade + Math.sin(clock * 2.4) * 0.04 },
    smear: null,
    glint: 0,
  }
}

export function swordLean(player: Player): number {
  const attack = player.attack

  if (!attack) {
    return 0
  }

  const t = attackProgress(attack)

  if (t > SWORD.strikeFrom && t < FOLLOW_END) {
    return 1
  }

  return 0
}

export function drawHeldSword(
  ctx: Ctx,
  player: Player,
  palette: Palette,
  bob: number,
  clock: number,
): void {
  const lean = swordLean(player) * player.facing

  drawStance(
    ctx,
    { x: player.x + lean, y: player.y + bob },
    player.facing,
    palette,
    currentStance(player, clock),
  )
}

const posedHold = ({ from, to, amount }: SwordPose) =>
  mix(HOLDS[from], HOLDS[to], easeInOut(amount))

export function drawPosedSword(
  ctx: Ctx,
  player: Player,
  palette: Palette,
  pose: SwordPose,
  glint: number,
): void {
  drawStance(ctx, player, player.facing, palette, { hold: posedHold(pose), smear: null, glint })
}

export function posedSwordTip(player: Player, pose: SwordPose): Point {
  const hold = posedHold(pose)
  const arm = direction(player.facing, hold.arm)
  const blade = direction(player.facing, hold.blade)
  const shoulder = frontShoulder(player, player.facing)

  return {
    x: shoulder.x + arm.x * ARM_LENGTH + blade.x * REACH,
    y: shoulder.y + arm.y * ARM_LENGTH + blade.y * REACH,
  }
}

const frontShoulder = (feet: Point, facing: number): Point => ({
  x: feet.x + facing * 2.5,
  y: feet.y - SHOULDER_HEIGHT,
})

function drawStance(
  ctx: Ctx,
  feet: Point,
  facing: number,
  palette: Palette,
  { hold, smear, glint }: Stance,
): void {
  const front = frontShoulder(feet, facing)
  const back: Point = { x: feet.x - facing * 1.5, y: front.y }
  const arm = direction(facing, hold.arm)
  const blade = direction(facing, hold.blade)
  const hands: Point = { x: front.x + arm.x * ARM_LENGTH, y: front.y + arm.y * ARM_LENGTH }
  const lowHand: Point = { x: hands.x - blade.x * 2, y: hands.y - blade.y * 2 }
  const sleeve = palette.k ?? '#000'
  const skin = palette.s ?? '#fff'

  if (smear) {
    drawSmear(ctx, hands, facing, smear.from, hold.blade, smear.strength)
  }

  drawLimb(ctx, back, lowHand, sleeve, skin)
  drawSword(ctx, hands, blade, 0)
  drawLimb(ctx, front, hands, palette.K ?? sleeve, skin)
  plot(ctx, skin, lowHand.x, lowHand.y)
  drawFist(ctx, hands, skin)

  if (glint > 0) {
    drawGlint(ctx, {
      x: hands.x + blade.x * REACH * Math.min(1, glint + 0.4),
      y: hands.y + blade.y * REACH * Math.min(1, glint + 0.4),
    })
  }
}

function drawGlint(ctx: Ctx, at: Point): void {
  addGlow(ctx, 'rgba(255,250,220,.8)', at.x, at.y, 8)
  fillRect(ctx, '#ffffff', at.x - 2, at.y, 5, 1)
  fillRect(ctx, '#ffffff', at.x, at.y - 2, 1, 5)
}

const drawFist = (ctx: Ctx, at: Point, skin: string) =>
  fillRect(ctx, skin, at.x - 0.5, at.y - 0.5, 2, 2)

export function drawLimb(ctx: Ctx, from: Point, to: Point, sleeve: string, skin: string): void {
  const length = Math.hypot(to.x - from.x, to.y - from.y)
  const flat = Math.abs(to.x - from.x) >= Math.abs(to.y - from.y)

  for (let s = 0; s <= length; s += 0.5) {
    const t = length ? s / length : 0
    const x = lerp(from.x, to.x, t)
    const y = lerp(from.y, to.y, t)

    if (s >= SLEEVE_LENGTH) {
      plot(ctx, skin, x, y)

      continue
    }

    plot(ctx, sleeve, x, y)

    const shadeX = flat ? x : x + 1
    const shadeY = flat ? y + 1 : y

    plot(ctx, sleeve, shadeX, shadeY)
  }
}

function drawSword(ctx: Ctx, hilt: Point, blade: Point, buried: number): void {
  const side: Point = { x: -blade.y, y: blade.x }

  const at = (along: number, across: number) =>
    [
      hilt.x + blade.x * along + side.x * across,
      hilt.y + blade.y * along + side.y * across,
    ] as const

  const dot = (color: string, along: number, across: number) => {
    const [x, y] = at(along, across)

    plot(ctx, color, x, y)
  }

  for (let s = -GRIP - 1; s <= -GRIP; s += 0.5) {
    dot(STEEL.pommel, s, 0)
  }

  for (let s = -GRIP + 1; s <= 1; s += 0.5) {
    dot(STEEL.grip, s, 0)
  }

  for (let w = -GUARD_WIDTH; w <= GUARD_WIDTH; w += 0.5) {
    dot(STEEL.guard, 2, w)
    dot(STEEL.guardShade, 2.5, w)
  }

  const end = 3 + BLADE - buried

  for (let s = 3; s <= end; s += 0.5) {
    const tip = 3 + BLADE - s < 3

    if (tip) {
      dot(STEEL.tip, s, 0)

      continue
    }

    dot(STEEL.edge, s, -1)
    dot(STEEL.fuller, s, 0)
    dot(STEEL.edge, s, 1)
  }

  const [glowX, glowY] = at(3 + (BLADE - buried) / 2, 0)

  addGlow(ctx, 'rgba(255,233,168,.22)', glowX, glowY, 12)
}

function drawSmear(
  ctx: Ctx,
  hands: Point,
  facing: number,
  from: number,
  to: number,
  strength: number,
): void {
  const tail = Math.max(-MAX_TRAIL, Math.min(MAX_TRAIL, from - to))
  const samples = Math.ceil(Math.abs(tail) * REACH * 1.3)

  ctx.globalCompositeOperation = 'lighter'

  for (let k = 0; k <= samples; k++) {
    const t = samples ? k / samples : 1
    const ray = direction(facing, to + tail * (1 - t))
    const inner = Math.round(lerp(REACH - 1, 7, t * t))

    ctx.globalAlpha = strength * t * t * 0.9

    for (let r = inner; r <= REACH + 1; r++) {
      const innerColor = r >= REACH - 3 ? '#fff0c0' : '#a8803a'
      const color = r >= REACH ? '#ffffff' : innerColor

      plot(ctx, color, hands.x + ray.x * r, hands.y + ray.y * r)
    }
  }

  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
}

const ARROW: SpriteRows = ['#######', '.#####.', '..###..', '...#...']
const ARROW_COLORS: Palette = { '#': '#ffffff' }

export function drawLooseSword(
  ctx: Ctx,
  x: number,
  y: number,
  spin: number,
  planted: boolean,
): void {
  if (planted) {
    drawSword(ctx, { x, y: y - (3 + BLADE - BURIED) }, { x: 0, y: 1 }, BURIED)

    return
  }

  const blade = direction(1, spin)

  drawSword(ctx, { x: x - blade.x * 12, y: y - blade.y * 12 }, blade, 0)
}

export function drawDroppedSword(ctx: Ctx, drop: SwordDrop, clock: number): void {
  if (!drop.landed) {
    addGlow(ctx, 'rgba(255,220,120,.4)', drop.x, drop.y - 12, 20)
    drawLooseSword(ctx, drop.x, drop.y - 12, drop.spin, false)

    return
  }

  const hilt: Point = { x: drop.x, y: drop.floor - (3 + BLADE - BURIED) }

  ctx.globalAlpha = 0.2
  fillRect(ctx, '#ffe9a8', drop.x - 3, 0, 7, drop.floor)
  ctx.globalAlpha = 1
  fillEllipse(ctx, drop.x, drop.floor, 7, 1, 'rgba(0,0,0,.5)')

  const crackOffsets = [-5, -3, 3, 4]

  for (const dx of crackOffsets) {
    const crackDrop = dx % 2 ? 1 : 0

    fillRect(ctx, '#15121a', drop.x + dx, drop.floor + crackDrop, 2, 1)
  }

  addGlow(
    ctx,
    'rgba(255,210,90,.45)',
    drop.x,
    hilt.y + 6,
    20 + Math.round(Math.sin(clock * 4) * 2) * 2,
  )

  drawLooseSword(ctx, drop.x, drop.floor, 0, true)
  drawSparkles(ctx, drop.x, hilt.y + 8, clock)

  drawSprite(
    ctx,
    ARROW,
    ARROW_COLORS,
    drop.x - 3,
    hilt.y - 14 - Math.round(Math.abs(Math.sin(clock * 5)) * 3),
  )
}

function drawSparkles(ctx: Ctx, x: number, y: number, clock: number): void {
  for (let i = 0; i < 4; i++) {
    const angle = clock * 2 + i * 1.57
    const sparkleX = x + Math.cos(angle) * 12
    const sparkleY = y + Math.sin(angle) * 10

    if (Math.floor(clock * 8 + i * 3) % 4 === 0) {
      fillRect(ctx, '#ffffff', sparkleX - 1, sparkleY, 3, 1)
      fillRect(ctx, '#ffffff', sparkleX, sparkleY - 1, 1, 3)
    } else {
      fillRect(ctx, '#ffe27a', sparkleX, sparkleY, 1, 1)
    }
  }
}
