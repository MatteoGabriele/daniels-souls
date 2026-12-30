import type { Point } from '../../level'
import { OUTLINE, RAMPS } from './colors'
import type { WarcatPose } from './poses'
import type { Raster } from './raster'

type Offset = readonly [x: number, y: number]

const EYE = { glow: '#ffd23a', core: '#ffffff' }
const FANG_LENGTH = 3

const snub = (x: number) => {
  if (x > 3) {
    return 3 + (x - 3) * 0.62
  }

  return x
}

const face = (head: Point, offsets: readonly Offset[]): Point[] =>
  offsets.map(([x, y]) => ({ x: head.x + snub(x), y: head.y + y }))

const SKULL: Offset[] = [
  [-7, -2],
  [-4, -7],
  [2, -7],
  [6, -3],
  [10, -2],
  [11, 3],
  [5, 4.5],
  [-1, 6],
  [-6, 4],
]

const NOSE: Offset[] = [
  [8.5, -2],
  [11.5, -1.5],
  [10.5, 1],
]

const LIP: Offset[] = [
  [10, 2],
  [5, 3],
  [3, 1.6],
]

const MASK: Offset[] = [
  [-8, 2],
  [-7, -5],
  [-3, -8],
  [3, -8],
  [7, -3],
  [9, -2],
  [6, -1],
  [3, -3],
  [0, -3],
  [0, 2],
  [-3, 6],
  [-6, 6],
]

const MASK_TRIM: Offset[] = [
  [0, 2],
  [0, -3],
  [3, -3],
  [6, -1],
  [9, -2],
]

const BACK_EAR: Offset[] = [
  [-7, -5],
  [-9, -14],
  [-2, -8],
]

const FRONT_EAR: Offset[] = [
  [-2, -7],
  [-2, -15],
  [4, -7],
]

const CREST: Offset[] = [
  [7, -3],
  [1, -9],
  [-7, -12],
  [-3, -7],
  [2, -5],
]

export function drawHead(raster: Raster, pose: WarcatPose): void {
  const head = pose.head

  drawJaw(raster, head, pose.jaw)
  raster.blob(face(head, SKULL), RAMPS.fur)
  raster.poly(face(head, NOSE), RAMPS.nose, { line: false })
  raster.stroke(face(head, LIP), RAMPS.fur[3])

  if (!pose.shut || pose.jaw > 0.5) {
    drawFangs(raster, head)
  }

  raster.poly(face(head, MASK), RAMPS.green)
  raster.stroke(face(head, MASK_TRIM), RAMPS.gold[1])
  raster.poly(face(head, BACK_EAR), RAMPS.ink)
  raster.poly(face(head, FRONT_EAR), RAMPS.ink)
  raster.poly(face(head, CREST), RAMPS.gold)
  drawEye(raster, head, pose.shut)
}

function drawJaw(raster: Raster, head: Point, jaw: number): void {
  const drop = 1 + jaw * 4.5

  raster.poly(
    face(head, [
      [1, 2],
      [8, 4],
      [7.5 - jaw, 4 + drop],
      [3, 5 + drop],
      [-3, 6],
    ]),
    RAMPS.fur,
  )

  if (jaw > 0.25) {
    raster.poly(
      face(head, [
        [1, 2],
        [9, 3],
        [8 - jaw, 3 + drop],
        [2, 2 + drop * 0.7],
      ]),
      RAMPS.mouth,
      { line: false },
    )
  }
}

function drawFangs(raster: Raster, head: Point): void {
  const fangs = [5, 8.5]

  for (const x of fangs) {
    raster.stroke(
      [
        { x: head.x + snub(x), y: head.y + 4 },
        { x: head.x + snub(x) - 0.5, y: head.y + 4 + FANG_LENGTH },
      ],
      '#ffffff',
    )
  }
}

function drawEye(raster: Raster, head: Point, shut: boolean): void {
  raster.stroke(
    face(head, [
      [0, -5],
      [6, -2],
    ]),
    OUTLINE,
  )

  const lidColor = shut ? RAMPS.ink[1] : EYE.glow

  raster.stroke(
    face(head, [
      [1, -3],
      [5, -1],
    ]),
    lidColor,
  )

  if (!shut) {
    raster.stroke(
      face(head, [[4, -1.4]]).flatMap((point) => [point, point]),
      EYE.core,
    )
  }
}
