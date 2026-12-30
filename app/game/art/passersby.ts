import { fillRect } from '#engine/pixel'
import { BOOT_TIME } from '../agent'
import { hqEntrance } from '../level'
import { isStanding, PATH, peopleOf, type Passerby } from '../passersby'
import type { World } from '../world'
import { drawFigure, drawStudent, type Outfit } from './student'
import { viewport } from '../viewport'

type Ctx = CanvasRenderingContext2D

const JEANS = { p: '#3a4a6a', P: '#2a3650', w: '#d8dce4' }

const OUTFITS: Outfit[] = [
  {
    h: '#1e1818',
    s: '#a8704e',
    e: '#1a1420',
    o: '#8a5a3e',
    b: '#7a4a2a',
    j: '#2e7a68',
    J: '#205a4c',
    d: '#d8dce4',
    ...JEANS,
  },
  {
    h: '#c08a3e',
    l: '#c08a3e',
    s: '#e4b898',
    e: '#1a1420',
    o: '#c8967a',
    b: '#3a3e4a',
    j: '#b05a34',
    J: '#824024',
    d: '#e8dcc4',
    ...JEANS,
  },
  {
    h: '#7a2e22',
    l: '#7a2e22',
    s: '#ecc4a8',
    e: '#1a1420',
    o: '#d0a084',
    b: '#8a7a3a',
    j: '#4a5a72',
    J: '#364458',
    d: '#c8d0dc',
    p: '#4a3e38',
    P: '#362c28',
    w: '#c0402e',
  },
  {
    h: '#14141a',
    s: '#d8a680',
    e: '#1a1420',
    o: '#b88864',
    b: '#2a5a8a',
    j: '#a8a294',
    J: '#7e7a70',
    d: '#5a606c',
    p: '#26282e',
    P: '#1a1c22',
    w: '#d8dce4',
  },
]

const FADE = 12
const STEP_RATE = 5
const MARGIN = 12

export function drawPassersby(ctx: Ctx, world: World, viewX: number): void {
  for (const person of peopleOf(world)) {
    const outfit = OUTFITS[person.look % OUTFITS.length]

    if (
      !outfit ||
      person.away > 0 ||
      person.x < viewX - MARGIN ||
      person.x > viewX + viewport.width + MARGIN
    ) {
      continue
    }

    if (person.glitch > 0) {
      drawTurning(ctx, person, outfit, world.clock)

      continue
    }

    ctx.globalAlpha = opacity(person)
    drawStrolling(ctx, person, outfit)
    ctx.globalAlpha = 1
  }
}

function opacity({ role, x }: Passerby): number {
  let right: number

  if (role === 'lobby') {
    right = 1
  } else {
    right = (PATH.right - x) / FADE
  }

  return Math.max(0, Math.min(1, (x - PATH.left) / FADE, right))
}

function drawTurning(
  ctx: Ctx,
  { x, facing, agent }: Passerby,
  outfit: Outfit,
  clock: number,
): void {
  const rise = agent ? Math.min(1, 1 - agent.timer / BOOT_TIME) : 0

  drawStudent(
    ctx,
    { x: Math.round(x), y: hqEntrance.y, facing, time: clock, glitch: 1, rise },
    outfit,
  )
}

function drawStrolling(ctx: Ctx, person: Passerby, outfit: Outfit): void {
  const { x, facing, walkTime } = person
  const y = hqEntrance.y

  if (!isStanding(person)) {
    drawFigure(
      ctx,
      {
        x,
        y,
        facing,
        step: Math.floor(walkTime * STEP_RATE) % 2 ? 'stepA' : 'stepB',
        arms: 'swing',
      },
      outfit,
    )

    return
  }

  drawFigure(ctx, { x, y, facing, step: 'stand', arms: 'phone' }, outfit)
  fillRect(ctx, '#10141c', x + facing * 6 - 1, y - 11, 2, 3)
  fillRect(ctx, '#9ad0ff', x + facing * 6 - 1, y - 10, 1, 1)
}
