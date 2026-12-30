import type { Point } from '../../level'
import { between, type Joint, type Raster } from './raster'
import type { WarcatPose } from './poses'
import { RAMPS, OUTLINE } from './colors'

type Offset = readonly [x: number, y: number]

const joint = (point: Point, r: number): Joint => ({ ...point, r })

const angleOf = (pose: WarcatPose) =>
  Math.atan2(pose.shoulder.y - pose.hip.y, pose.shoulder.x - pose.hip.x)

function turned(center: Point, angle: number, offsets: readonly Offset[]): Point[] {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)

  const points = offsets.map(([x, y]) => ({
    x: center.x + x * cos - y * sin,
    y: center.y + x * sin + y * cos,
  }))

  return points
}

const TAIL_WIDTHS = [2.2, 1.9, 1.9, 1.8, 1.6]

export function drawTail(raster: Raster, pose: WarcatPose): void {
  raster.limb(
    pose.tail.map((point, i) => joint(point, TAIL_WIDTHS[i] ?? 1.6)),
    RAMPS.ink,
  )
}

export function drawTorso(raster: Raster, pose: WarcatPose): void {
  const angle = angleOf(pose)
  const middle = between(pose.hip, pose.shoulder, 0.5)

  const outline = [
    ...turned(pose.hip, angle, [
      [-6, -1],
      [-2, -6],
      [6, -6],
    ]),
    ...turned(middle, angle, [[0, -5]]),
    ...turned(pose.shoulder, angle, [
      [-4, -9],
      [3, -8],
      [8, -1],
      [6, 8],
      [-3, 10],
    ]),
    ...turned(middle, angle, [[0, 6]]),
    ...turned(pose.hip, angle, [
      [4, 6],
      [-4, 5],
    ]),
  ]

  raster.blob(outline, RAMPS.fur, { depth: 4 })
}

function frontLeg(root: Point, paw: Point): Joint[] {
  const top = { x: root.x, y: root.y + 4 }
  const bend = Math.max(0, 1 - Math.hypot(paw.x - top.x, paw.y - top.y) / 22)
  const elbow = between(top, paw, 0.5)

  return [joint(top, 5.4), joint({ x: elbow.x - 1 - bend * 7, y: elbow.y }, 3.4), joint(paw, 2.6)]
}

function hindLeg(root: Point, paw: Point): Joint[] {
  const top = { x: root.x, y: root.y + 2 }
  const bend = Math.max(0.2, 1.4 - Math.hypot(paw.x - top.x, paw.y - top.y) / 20)
  const knee = between(top, paw, 0.45)
  const hock = between(top, paw, 0.78)

  return [
    joint(top, 6.5),
    joint({ x: knee.x + bend * 5, y: knee.y }, 4),
    joint({ x: hock.x - bend * 3, y: hock.y }, 2.3),
    joint(paw, 2.3),
  ]
}

function drawLeg(raster: Raster, joints: Joint[], pose: WarcatPose, far: boolean): void {
  const ramp = far ? RAMPS.farFur : RAMPS.fur

  raster.limb(joints, ramp)

  const [ankle, paw] = joints.slice(-2)

  if (!ankle || !paw) {
    return
  }

  if (!far) {
    const top = between(ankle, paw, 0.05)

    raster.limb(
      [joint(top, ankle.r + 0.6), joint(between(ankle, paw, 0.75), paw.r + 0.6)],
      RAMPS.green,
    )
  }

  raster.blob(
    turned(paw, 0, [
      [-3, -1],
      [1, -2],
      [5, 0],
      [5, 2.6],
      [-3, 2.6],
    ]),
    ramp,
  )

  const clawOffsets = pose.claws ? [4, 6] : [2, 4]

  for (const x of clawOffsets) {
    const clawColor = pose.claws ? '#ffffff' : OUTLINE

    raster.dot({ x: paw.x + x, y: paw.y + 2 }, clawColor)
  }
}

export function drawFarLegs(raster: Raster, pose: WarcatPose): void {
  drawLeg(raster, hindLeg({ x: pose.hip.x + 4, y: pose.hip.y }, pose.farHind), pose, true)

  drawLeg(
    raster,
    frontLeg({ x: pose.shoulder.x + 4, y: pose.shoulder.y }, pose.farFront),
    pose,
    true,
  )
}

export function drawNearLegs(raster: Raster, pose: WarcatPose): void {
  drawLeg(raster, hindLeg(pose.hip, pose.nearHind), pose, false)
  drawLeg(raster, frontLeg(pose.shoulder, pose.nearFront), pose, false)
}

const PATCH: Offset[] = [
  [-6, -2],
  [-3, -6],
  [9, -7],
  [9, 1],
  [4, 4],
  [-1, 1],
]

const SADDLE: Offset[] = [
  [-6, -5],
  [-7, -10],
  [-4, -7],
  [2, -6],
  [7, -11],
  [9, -8],
  [8, -3],
  [6, 3],
  [0, 5],
  [-4, 3],
]

const SADDLE_HEM: Offset[] = [
  [-5, 0],
  [-4, 3],
  [0, 4],
  [5, 3],
  [8, -2],
]

const SADDLE_RIM: Offset[] = [
  [-7, -10],
  [-4, -7],
  [2, -6],
  [7, -11],
]

export function drawSaddle(raster: Raster, pose: WarcatPose): void {
  const angle = angleOf(pose)
  const seat = between(pose.hip, pose.shoulder, 0.5)

  raster.blob(turned(pose.hip, angle, PATCH), RAMPS.ink, { line: false })

  const [top, belly] = turned(seat, angle, [
    [-1, -4],
    [1, 7],
  ])

  if (top && belly) {
    raster.limb([joint(top, 1.4), joint(belly, 1.4)], RAMPS.gold)
  }

  raster.blob(turned(seat, angle, SADDLE), RAMPS.green)
  raster.stroke(turned(seat, angle, SADDLE_HEM), RAMPS.gold[1])
  raster.stroke(turned(seat, angle, SADDLE_RIM), RAMPS.gold[0])
}

export function drawNeck(raster: Raster, pose: WarcatPose): void {
  const { shoulder, head } = pose

  raster.limb(
    [joint({ x: shoulder.x + 2, y: shoulder.y }, 7), joint({ x: head.x - 2, y: head.y + 1 }, 6)],
    RAMPS.fur,
  )

  const collar = between(shoulder, head, 0.35)
  const tilt = Math.atan2(head.y - shoulder.y, head.x - shoulder.x) + 0.25

  const [top, bottom] = turned(collar, tilt, [
    [0, -7.5],
    [0, 8],
  ])

  if (top && bottom) {
    raster.limb([joint(top, 1.7), joint(bottom, 1.7)], RAMPS.gold)
  }
}
