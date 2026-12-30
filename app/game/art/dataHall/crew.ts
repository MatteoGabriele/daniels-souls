import { addGlow, fillRect } from '#engine/pixel'
import { BODY, type Pose, type TechnicianArt } from '../serverRoom/technicianArt'
import { DEPTH, floorAt, HALL, type HallScene, isInView, projectX } from './view'

type Ctx = CanvasRenderingContext2D

interface Walker {
  speed: number
  phase: number
  cart: boolean
}

const RANGE = { left: HALL.left - 140, right: HALL.right + 140 }
const LENGTH = RANGE.right - RANGE.left
const FLOOR = floorAt(DEPTH.crew)

const SIZE = {
  width: Math.round(BODY.width / DEPTH.crew) + 1,
  height: Math.round(BODY.height / DEPTH.crew) + 1,
}

const WALKERS: Walker[] = [
  { speed: 22, phase: 190, cart: true },
  { speed: 27, phase: 560, cart: false },
  { speed: 25, phase: 1230, cart: false },
]

const INSPECTOR_OFFSETS = [188, 453]
const INSPECTORS = INSPECTOR_OFFSETS.map((x) => HALL.left + x)

export function drawCrew(ctx: Ctx, art: TechnicianArt, { eye, clock }: HallScene): void {
  for (const worldX of INSPECTORS) {
    const isReading = (clock + worldX) % 7 < 5
    const pose: Pose = isReading ? 'tablet' : 'reach'
    const x = projectX(eye, worldX, DEPTH.crew)

    drawFigure(ctx, art, eye, x, pose, false)

    if (pose === 'tablet' && isInView(eye, x)) {
      addGlow(ctx, 'rgba(130,190,210,.4)', x + 3, FLOOR - 7, 7, 0.7)
    }
  }

  for (const walker of WALKERS) {
    const travel = (clock * walker.speed + walker.phase) % (LENGTH * 2)
    const back = travel > LENGTH

    let walkerX: number

    if (back) {
      walkerX = RANGE.right - (travel - LENGTH)
    } else {
      walkerX = RANGE.left + travel
    }

    const x = projectX(eye, walkerX, DEPTH.crew)
    const isStepping = Boolean(Math.floor(clock * 4 + walker.phase) % 2)
    const stepPose = isStepping ? 'sideStep' : 'side'

    drawFigure(ctx, art, eye, x, stepPose, back)

    if (walker.cart && isInView(eye, x)) {
      const cartOffset = back ? -10 : 10

      drawCart(ctx, x + cartOffset)
    }
  }
}

function drawFigure(
  ctx: Ctx,
  art: TechnicianArt,
  eye: number,
  x: number,
  pose: Pose,
  flip: boolean,
): void {
  const image = art[pose][0]

  if (!image || !isInView(eye, x)) {
    return
  }

  ctx.save()
  ctx.translate(x, FLOOR - SIZE.height)

  if (flip) {
    ctx.scale(-1, 1)
  }

  ctx.drawImage(image, -Math.floor(SIZE.width / 2), 0, SIZE.width, SIZE.height)
  ctx.restore()
}

function drawCart(ctx: Ctx, x: number): void {
  fillRect(ctx, '#05080c', x - 5, FLOOR - 8, 10, 6)
  fillRect(ctx, '#34505e', x - 5, FLOOR - 8, 10, 1)
  fillRect(ctx, '#ffb84a', x + 2, FLOOR - 5, 1, 1)

  const wheelOffsets = [-4, 2]

  for (const dx of wheelOffsets) {
    fillRect(ctx, '#020304', x + dx, FLOOR - 2, 2, 2)
  }
}
