import type { Box } from '#engine/math'
import { fillRect } from '#engine/pixel'
import { FLOOR_Y } from '../constants'
import { boxAround, type LoosePackage } from '../loosePackages'
import { PACKAGE_SIZES } from '../packagePiles'
import { drawCarton, renderCarton, shadeCarton, type CartonImage } from './carton/render'

type Ctx = CanvasRenderingContext2D

const TURNS = 32
const JOLT_TIME = 0.15
const LAYER = 3
const SEEDS = [2, 7, 5, 2, 10, 5]
const ROOM_SHADE = 'rgba(20,11,32,.3)'

let sprites: CartonImage[][] | undefined

const bakeAll = () => {
  const packages = PACKAGE_SIZES.map((size, i) => {
    const turns = Array.from({ length: TURNS }, (_, turn) =>
      shadeCarton(
        renderCarton({ ...size, depth: 0, seed: SEEDS[i] ?? 0 }, (turn / TURNS) * Math.PI * 2),
        ROOM_SHADE,
      ),
    )

    return turns
  })

  return packages
}

export function drawLoosePackages(ctx: Ctx, packages: LoosePackage[], clock: number): void {
  sprites ??= bakeAll()

  const sorted = packages.map((loose) => ({ loose, box: boxAround(loose) })).sort(inFront)

  for (const placed of sorted) {
    const { left, right } = placed.box

    if (isOnFloor(placed)) {
      fillRect(
        ctx,
        'rgba(8,4,12,.5)',
        Math.round(left) - 1,
        FLOOR_Y,
        Math.round(right - left) + 2,
        1,
      )
    }
  }

  for (const {
    loose: { x, y, size, angle, joltAt },
  } of sorted) {
    const turn = ((Math.round((angle / (Math.PI * 2)) * TURNS) % TURNS) + TURNS) % TURNS
    const sprite = sprites[size]?.[turn]

    if (sprite) {
      const jolt = clock - joltAt < JOLT_TIME ? 1 : 0

      drawCarton(ctx, sprite, x + jolt, y)
    }
  }
}

interface Placed {
  loose: LoosePackage
  box: Box
}

const isOnFloor = ({ loose, box }: Placed) => !loose.isThrown && FLOOR_Y - box.bottom < 2

const layerOf = ({ box: { bottom } }: Placed) => Math.round(bottom / LAYER)

const inFront = (a: Placed, b: Placed) => {
  return (
    Number(a.loose.isThrown) - Number(b.loose.isThrown) ||
    layerOf(b) - layerOf(a) ||
    a.loose.x - b.loose.x
  )
}
