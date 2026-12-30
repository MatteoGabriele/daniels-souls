import { addGlow, drawRing, fillRect, recolor } from '#engine/pixel'
import { HEAL_TIME } from '../drink'
import {
  drawDaniel,
  LOOK_COLORS,
  type ArmPose,
  type DanielPose,
  type StrikePhase,
} from '../sprites'
import { drawAgent } from './agent'
import { drawDrink } from './drink'

type Ctx = CanvasRenderingContext2D
type DrawScene = (ctx: Ctx, time: number) => void

export type Move = 'walk' | 'jump' | 'drop' | 'dash' | 'punch' | 'stomp' | 'nitro' | 'heal'

export const SCENE_WIDTH = 64
export const SCENE_HEIGHT = 36

const CENTER = SCENE_WIDTH / 2
const FLOOR = 32
const PALETTE = LOOK_COLORS.stripes
const GHOST = recolor(PALETTE, '#8a7aff')
const CHARGED = { ...PALETTE, K: '#ffffff', k: '#00a862', Y: '#d8ffe9', s: '#f4e0c8' }

function daniel(ctx: Ctx, pose: Partial<DanielPose>): void {
  drawDaniel(ctx, {
    x: CENTER,
    y: FLOOR,
    facing: 1,
    legs: 'stand',
    arm: 'rest',
    look: 'stripes',
    palette: PALETTE,
    ...pose,
  })
}

function drawFloor(ctx: Ctx): void {
  fillRect(ctx, '#2a1a20', 0, FLOOR, SCENE_WIDTH, SCENE_HEIGHT - FLOOR)
  fillRect(ctx, '#6a4a3a', 0, FLOOR, SCENE_WIDTH, 1)
}

function arc(time: number, start: number, duration: number): number {
  const progress = (time - start) / duration

  if (progress <= 0 || progress >= 1) {
    return 0
  }

  return Math.sin(progress * Math.PI)
}

const WALK = { from: 12, to: 52, time: 1.4 }

function drawWalk(ctx: Ctx, time: number): void {
  const lap = (time / WALK.time) % 2
  const forward = lap < 1
  const progress = forward ? lap : 2 - lap
  const step = Math.floor(time * 9) % 2

  drawFloor(ctx)

  daniel(ctx, {
    x: WALK.from + (WALK.to - WALK.from) * progress,
    y: FLOOR - step,
    facing: forward ? 1 : -1,
    legs: step ? 'stepA' : 'stepB',
  })
}

function drawJump(ctx: Ctx, time: number): void {
  const lift = arc(time % 1.2, 0.5, 0.6) * 11

  drawFloor(ctx)
  daniel(ctx, { y: FLOOR - lift, legs: lift > 0 ? 'air' : 'stand' })
}

const LEDGE = 21
const DROP = { start: 0.7, time: 0.25, jumpStart: 1.6, jumpTime: 0.35, loop: 2.2 }

function dropHeight(time: number): number {
  const fall = Math.min(1, Math.max(0, (time - DROP.start) / DROP.time))
  const rise = Math.min(1, Math.max(0, (time - DROP.jumpStart) / DROP.jumpTime))

  return LEDGE + (FLOOR - LEDGE) * (fall * fall - Math.sin((rise * Math.PI) / 2))
}

function drawDrop(ctx: Ctx, time: number): void {
  const y = dropHeight(time % DROP.loop)

  drawFloor(ctx)
  fillRect(ctx, '#8a6a4a', CENTER - 16, LEDGE, 32, 1)
  fillRect(ctx, '#4a342c', CENTER - 16, LEDGE + 1, 32, 1)
  fillRect(ctx, '#3a2824', CENTER - 14, LEDGE + 2, 1, FLOOR - LEDGE - 2)
  fillRect(ctx, '#3a2824', CENTER + 13, LEDGE + 2, 1, FLOOR - LEDGE - 2)

  const isOnGround = y === LEDGE || y === FLOOR
  const legs = isOnGround ? 'stand' : 'air'

  daniel(ctx, { y, legs })
}

const DASH = { from: 13, to: 51, wait: 0.7, time: 0.25, loop: 1.1 }

function drawDash(ctx: Ctx, time: number): void {
  const forward = Math.floor(time / DASH.loop) % 2 === 0
  const facing = forward ? 1 : -1
  const start = forward ? DASH.from : DASH.to
  const progress = Math.min(1, Math.max(0, ((time % DASH.loop) - DASH.wait) / DASH.time))
  const x = start + (DASH.to - DASH.from) * progress * facing
  const dashing = progress > 0 && progress < 1

  drawFloor(ctx)

  if (dashing) {
    for (const [gap, alpha] of [
      [18, 0.15],
      [12, 0.25],
      [6, 0.4],
    ] as const) {
      if (Math.abs(x - start) < gap) {
        continue
      }

      ctx.globalAlpha = alpha
      daniel(ctx, { x: x - gap * facing, facing, legs: 'air', palette: GHOST })
    }

    ctx.globalAlpha = 1
  }

  daniel(ctx, { x, facing, legs: dashing ? 'air' : 'stand' })
}

function drawTarget(ctx: Ctx, x: number, y: number, struck: boolean, time: number): void {
  drawAgent(ctx, {
    x,
    y,
    facing: -1,
    stepping: false,
    pose: struck ? 'low' : 'guard',
    angry: false,
    flash: struck,
    rise: 1,
    strikeT: 1,
    model: 'autocompleter',
    time,
  })
}

const COMBO: ArmPose[] = ['jab', 'cross', 'hook']
const PUNCH_TIME = 0.35

function strikePhase(progress: number): StrikePhase {
  if (progress < 0.3) {
    return 'load'
  }

  return progress < 0.7 ? 'hit' : 'recover'
}

function drawPunch(ctx: Ctx, time: number): void {
  const beat = (time / PUNCH_TIME) % (COMBO.length + 1.5)
  const arm = COMBO[Math.floor(beat)]
  const strike = strikePhase(beat % 1)
  const struck = arm !== undefined && strike === 'hit'

  drawFloor(ctx)

  const targetX = struck ? 41 : 40

  drawTarget(ctx, targetX, FLOOR, struck, time)
  daniel(ctx, { x: 26, legs: arm ? 'stance' : 'stand', arm: arm ?? 'rest', strike })
}

const STOMP = { time: 0.8, headY: 28, agentY: 47 }

function drawStomp(ctx: Ctx, time: number): void {
  const beat = time % STOMP.time
  const struck = beat < 0.12

  const hitDrop = struck ? 1 : 0

  drawTarget(ctx, CENTER, STOMP.agentY + hitDrop, struck, time)
  daniel(ctx, { y: STOMP.headY - arc(beat, 0, STOMP.time) * 8, legs: 'air' })
}

const NITRO = { start: 0.5, time: 0.9, loop: 1.9 }

function drawNitro(ctx: Ctx, time: number): void {
  const blast = ((time % NITRO.loop) - NITRO.start) / NITRO.time
  const active = blast >= 0 && blast < 1

  drawFloor(ctx)

  if (!active) {
    daniel(ctx, {})

    return
  }

  addGlow(ctx, 'rgba(0,220,130,.6)', CENTER, FLOOR - 10, 26, 1 - blast)
  ctx.globalAlpha = 1 - blast
  drawRing(ctx, CENTER, FLOOR - 10, 6 + blast * 28, '#00dc82')
  drawRing(ctx, CENTER, FLOOR - 10, 3 + blast * 20, '#ffe27a')
  ctx.globalAlpha = 1

  daniel(ctx, {
    y: FLOOR - Math.round(2 * Math.sin(blast * Math.PI)),
    legs: 'stance',
    arm: 'raise',
    palette: CHARGED,
  })
}

const HEAL_WAIT = 0.6

function drawHeal(ctx: Ctx, time: number): void {
  const elapsed = (time % (HEAL_TIME + HEAL_WAIT)) - HEAL_WAIT

  drawFloor(ctx)
  daniel(ctx, { arm: elapsed < 0 ? 'rest' : 'drink' })

  if (elapsed >= 0) {
    drawDrink(ctx, { x: CENTER, y: FLOOR, facing: 1, elapsed, palette: PALETTE })
  }
}

const SCENES: Record<Move, { draw: DrawScene; stillAt: number }> = {
  walk: { draw: drawWalk, stillAt: 0.8 },
  jump: { draw: drawJump, stillAt: 0.8 },
  drop: { draw: drawDrop, stillAt: 0.85 },
  dash: { draw: drawDash, stillAt: 0.85 },
  punch: { draw: drawPunch, stillAt: 0.17 },
  stomp: { draw: drawStomp, stillAt: 0.05 },
  nitro: { draw: drawNitro, stillAt: 0.8 },
  heal: { draw: drawHeal, stillAt: 1.1 },
}

export function drawMoveScene(ctx: Ctx, move: Move, time: number | null): void {
  const scene = SCENES[move]

  ctx.clearRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT)
  scene.draw(ctx, time ?? scene.stillAt)
}
