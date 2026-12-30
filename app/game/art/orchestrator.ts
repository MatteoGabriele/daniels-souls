import { addGlow, drawSprite, fillRect } from '#engine/pixel'
import {
  flailing,
  line,
  reachOut,
  type AgentLook,
  type ArmPair,
  type Point,
  type Reach,
} from './agent'
import { AGENT, NERD, SKIN, type OrchestratorForm } from './orchestratorForms'

type Ctx = CanvasRenderingContext2D
type Look = Omit<AgentLook, 'model'>

const WIDTH = 10
const HEIGHT = NERD.body.length + NERD.legs.stand.length
const ARM = 7
const RAISED = 9
const OVERHEAD = -1.75
const SLAM_DOWN = 0.7
const CONDUCT_RATE = 4
const GLIMPSE_PERIOD = 2.6
const GLIMPSE_TIME = 0.14
const FLOAT_RATE = 3
const GLITCH = ['#3aff7a', '#ff3ad0']
const AURA = 'rgba(180,140,255,.5)'
const SPARK = '#d8c0ff'

function armsFor(look: Look): ArmPair {
  const reach = (angle: number, length = ARM): Reach => ({ angle, length })

  if (look.pose === 'calm') {
    const wave = Math.sin(look.time * CONDUCT_RATE) * 0.5

    return { front: reach(-0.7 + wave), back: reach(-2.4 + wave) }
  }

  if (look.pose === 'guard') {
    return { front: reach(-0.6, 6), back: reach(-0.3, 5) }
  }

  if (look.pose === 'raise') {
    return { front: reach(OVERHEAD, RAISED), back: reach(OVERHEAD - 0.2, RAISED) }
  }

  if (look.pose === 'low') {
    return { front: reach(1.1, 6), back: reach(1.25, 6) }
  }

  if (look.pose === 'flail') {
    return flailing(look.time, ARM)
  }

  const angle = OVERHEAD + (SLAM_DOWN - OVERHEAD) * Math.min(1, look.strikeT)

  return { front: reach(angle, RAISED), back: reach(angle - 0.15, RAISED - 1) }
}

function drawArm(
  ctx: Ctx,
  shoulder: Point,
  fist: Point,
  form: OrchestratorForm,
  flash: boolean,
): void {
  const elbow = {
    x: shoulder.x + (fist.x - shoulder.x) * 0.35,
    y: shoulder.y + (fist.y - shoulder.y) * 0.35,
  }

  const sleeve = flash ? '#ffffff' : form.sleeve
  const forearm = flash ? '#ffffff' : form.forearm

  const armRows = [0, 1]

  for (const dy of armRows) {
    line(ctx, { x: shoulder.x, y: shoulder.y + dy }, { x: elbow.x, y: elbow.y + dy }, sleeve)
    line(ctx, { x: elbow.x, y: elbow.y + dy }, { x: fist.x, y: fist.y + dy }, forearm)
  }

  fillRect(ctx, '#140c10', fist.x - 2, fist.y - 1.5, 4, 4)
  fillRect(ctx, form.cuff, fist.x - 1.5, fist.y - 1, 3, 1)
  fillRect(ctx, SKIN, fist.x - 1.5, fist.y, 3, 2)
}

const glimpsing = (look: Look): boolean =>
  (look.time + look.x * 0.013) % GLIMPSE_PERIOD < GLIMPSE_TIME

const floatHeight = (look: Look): number => {
  if (look.pose === 'calm') {
    return 2 + Math.round(Math.sin(look.time * FLOAT_RATE))
  }

  return 0
}

export function drawOrchestrator(ctx: Ctx, look: Look): void {
  const glimpse = glimpsing(look)
  const form = glimpse ? AGENT : NERD
  const flicker = Math.floor(look.time * 30) % 2 ? 1 : -1
  const x = glimpse ? look.x + flicker : look.x
  const top = look.y - HEIGHT - floatHeight(look)
  const flip = look.facing < 0
  const left = Math.round(x - WIDTH / 2)
  const legs = look.stepping ? form.legs.step : form.legs.stand
  const moodPalette = look.angry ? form.angry : form.calm
  const palette = look.flash ? form.flash : moodPalette

  for (const [dx, dy] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ] as const) {
    drawSprite(ctx, form.body, form.outline, left + dx, top + dy, flip)
    drawSprite(ctx, legs, form.outline, left + dx, top + form.body.length + dy, flip)
  }

  const arms = armsFor(look)
  const backShoulder: Point = { x: x - look.facing * 2, y: top + 9 }
  const frontShoulder: Point = { x: x + look.facing * 2, y: top + 9 }
  const backFist = reachOut(backShoulder, look.facing, arms.back)
  const frontFist = reachOut(frontShoulder, look.facing, arms.front)

  drawArm(ctx, backShoulder, backFist, form, look.flash)
  drawSprite(ctx, form.body, palette, left, top, flip)
  drawSprite(ctx, legs, palette, left, top + form.body.length, flip)
  drawArm(ctx, frontShoulder, frontFist, form, look.flash)

  if (glimpse) {
    drawGlitchRows(ctx, x, top, look.time)
  } else {
    drawPsychicHands(ctx, look, [backFist, frontFist])
  }
}

function drawPsychicHands(ctx: Ctx, look: Look, fists: Point[]): void {
  if (look.pose !== 'calm' && look.pose !== 'raise') {
    return
  }

  for (const [i, fist] of fists.entries()) {
    const glowPower = look.pose === 'raise' ? 0.9 : 0.5

    addGlow(ctx, AURA, fist.x, fist.y, 6, glowPower)

    const angle = look.time * 7 + i * Math.PI

    fillRect(ctx, SPARK, fist.x + Math.cos(angle) * 3, fist.y + Math.sin(angle) * 3, 1, 1)
  }
}

function drawGlitchRows(ctx: Ctx, x: number, top: number, time: number): void {
  const tick = Math.floor(time * 30)

  for (let i = 0; i < 2; i++) {
    const row = (tick * 7 + i * 11) % HEIGHT
    const shift = ((tick + i) % 3) - 1

    fillRect(ctx, GLITCH[i] ?? '#ffffff', x - WIDTH / 2 + shift * 2, top + row, WIDTH, 1)
  }
}

export function orchestratorEyeGlow(
  ctx: Ctx,
  look: { x: number; y: number; facing: number },
): void {
  addGlow(ctx, 'rgba(255,40,40,.7)', look.x + look.facing * 2, look.y - HEIGHT + 4.5, 6)
}
