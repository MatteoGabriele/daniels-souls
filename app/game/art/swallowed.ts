import { fillRect } from '#engine/pixel'
import { ARCHIVE_BELT, BELT_SPEED, beltPath, CRATE, NODE_MODULES, PARCEL } from '../belts'
import { drawFixedPackage, FIXED, glowFixed } from './fixedPackage'
import { HOLE } from './nodeModules'

type Ctx = CanvasRenderingContext2D

const SWIRL_TIME = 1.7
const TURNS = 2.25
const SINK = 2
const DARK = '#08050e'
const TOP = NODE_MODULES.y - CRATE.height

export function drawSwallowed(ctx: Ctx, clock: number): void {
  const { path, count } = beltPath(ARCHIVE_BELT)
  const radius = ARCHIVE_BELT.right - path + PARCEL.width / 2 - NODE_MODULES.x

  ctx.save()
  clipToHole(ctx)

  for (let i = 0; i < count; i++) {
    const age = ((clock * BELT_SPEED + (i * path) / count) % path) / BELT_SPEED

    if (age < SWIRL_TIME) {
      drawSwirling(ctx, radius, age / SWIRL_TIME)
    }
  }

  ctx.restore()
}

function clipToHole(ctx: Ctx): void {
  ctx.beginPath()
  ctx.rect(NODE_MODULES.x - HOLE.x, TOP - 20, HOLE.x * 2, 20)
  ctx.ellipse(NODE_MODULES.x, TOP, HOLE.x, HOLE.y, 0, 0, Math.PI * 2)
  ctx.clip()
}

function drawSwirling(ctx: Ctx, radius: number, share: number): void {
  const angle = Math.PI * 2 * TURNS * share ** 1.3
  const reach = radius * (1 - share) ** 0.7
  const lift = (FIXED.height / 2) * (1 - Math.min(1, share * 4))
  const x = NODE_MODULES.x + Math.cos(angle) * reach
  const down = (Math.sin(angle) * reach * HOLE.y) / HOLE.x
  const y = TOP - lift + down + share * SINK

  if (share < 0.75) {
    glowFixed(ctx, x, y)

    const packageSize = share < 0.4 ? 1 : 0.6

    drawFixedPackage(ctx, x, y, packageSize)
  } else {
    const size = share < 0.9 ? 2 : 1

    fillRect(ctx, '#7af0b4', x - 1, y - 1, size, size)
  }

  ctx.globalAlpha = share * 0.6
  fillRect(ctx, DARK, x - 4, y - 3, 8, 7)
  ctx.globalAlpha = 1
}
