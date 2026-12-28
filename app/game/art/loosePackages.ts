import { ROWS, TILE } from '../constants'
import { boxAround, type LoosePackage } from '../loosePackages'
import { PACKAGE_SIZES } from '../packagePiles'
import { fillEllipse } from '../pixel'
import { drawCarton, renderCarton, shadeCarton, type CartonImage } from './carton/render'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE
const TURNS = 32
const DEPTH = 8
const JOLT_TIME = 0.15
const LAYER = 3
const SEEDS = [2, 7, 5, 2, 10, 5]
const ROOM_SHADE = 'rgba(20,11,32,.3)'

let sprites: CartonImage[][] | undefined

const bakeAll = () => PACKAGE_SIZES.map((size, i) =>
  Array.from({ length: TURNS }, (_, turn) => shadeCarton(renderCarton({ ...size, depth: DEPTH, seed: SEEDS[i] ?? 0 }, (turn / TURNS) * Math.PI * 2), ROOM_SHADE)))

export function drawLoosePackages(ctx: Ctx, packages: LoosePackage[], clock: number): void {
  sprites ??= bakeAll()
  const sorted = packages.map((loose) => ({ loose, bottom: boxAround(loose).bottom })).sort(inFront)
  for (const { loose, bottom } of sorted) {
    if (!loose.isThrown && FLOOR - bottom < 2) fillEllipse(ctx, loose.x + 1, FLOOR, Math.round(loose.width / 2) + 2, 1, 'rgba(8,4,12,.5)')
  }
  for (const { loose: { x, y, size, angle, joltAt } } of sorted) {
    const turn = ((Math.round((angle / (Math.PI * 2)) * TURNS) % TURNS) + TURNS) % TURNS
    const sprite = sprites[size]?.[turn]
    if (sprite) drawCarton(ctx, sprite, x + (clock - joltAt < JOLT_TIME ? 1 : 0), y)
  }
}

interface Placed {
  loose: LoosePackage
  bottom: number
}

const layerOf = ({ bottom }: Placed) => Math.round(bottom / LAYER)

const inFront = (a: Placed, b: Placed) => Number(a.loose.isThrown) - Number(b.loose.isThrown) || layerOf(b) - layerOf(a) || a.loose.x - b.loose.x
