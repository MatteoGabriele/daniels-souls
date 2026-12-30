import { clamp } from '#engine/math'
import type { Point } from '#engine/math'
import {
  boxBody,
  type Contact,
  corners,
  move,
  type Pose,
  resolve,
  type RigidBody,
  toLocal,
  toWorld,
} from '#engine/physics'
import { plushSpot } from './level'

const FLOOR = plushSpot.y
const GRAVITY = 110
const STEP = 1 / 960
const STEPS_PER_FRAME = 8
const PACE = 2.5
const FRAME_RATE = PACE / (STEP * STEPS_PER_FRAME)
const DURATION = 7

export const CASE_TOP = 124
const CASE_SIDE = 142
export const LOOSE = { x: 146.5, y: CASE_TOP - 1, width: 7, height: 2, nudge: 1.2 }
export const BROOM = { x: 135, y: FLOOR - 0.5, length: 22, angle: -0.05 }
export const PICTURE = { x: 116.5, y: 145.5, width: 11, height: 17 }

export interface Fall {
  book: Pose
  broom: number
  picture: Pose
}

interface Track {
  frames: Fall[]
  bookHits: number
  bookLands: number
  broomLands: number
  pictureHit: number
  pictureLands: number
  pictureFlat: number
}

function touchBox(
  box: RigidBody,
  width: number,
  height: number,
  point: Point,
): { normal: Point; depth: number } | null {
  const local = toLocal(box, point)
  const depthX = width / 2 - Math.abs(local.x)
  const depthY = height / 2 - Math.abs(local.y)

  if (depthX < 0 || depthY < 0) {
    return null
  }

  const isSide = depthX < depthY
  const axis = isSide ? { x: -Math.sign(local.x), y: 0 } : { x: 0, y: -Math.sign(local.y) }
  const sin = Math.sin(box.angle)
  const cos = Math.cos(box.angle)

  return {
    normal: { x: axis.x * cos - axis.y * sin, y: axis.x * sin + axis.y * cos },
    depth: isSide ? depthX : depthY,
  }
}

function touchHandle(broom: RigidBody, point: Point): { normal: Point; depth: number } | null {
  const local = toLocal(broom, point)

  if (local.y > 0 || local.y < -BROOM.length) {
    return null
  }

  const depth = local.x + 0.5

  if (depth < 0 || depth > 2.5) {
    return null
  }

  return { normal: { x: -Math.cos(broom.angle), y: -Math.sin(broom.angle) }, depth }
}

function simulate(): Track {
  const track: Track = {
    frames: [],
    bookHits: 0,
    bookLands: 0,
    broomLands: 0,
    pictureHit: 0,
    pictureLands: 0,
    pictureFlat: 0,
  }

  const book = boxBody(LOOSE.x - LOOSE.nudge * 4, LOOSE.y, LOOSE.width, LOOSE.height, 1)
  const picture = boxBody(PICTURE.x, PICTURE.y, PICTURE.width, PICTURE.height, 1.5)

  const broom: RigidBody = {
    ...BROOM,
    vx: 0,
    vy: 0,
    spin: 0,
    inverseMass: 0,
    inverseInertia: 3 / (1.2 * BROOM.length ** 2),
  }

  book.vx = -9

  for (let count = 0; count * STEP < DURATION; count++) {
    const time = (count * STEP) / PACE
    const contacts: Contact[] = []

    book.vy += GRAVITY * STEP

    if (track.bookHits) {
      broom.spin += ((3 * GRAVITY) / (2 * BROOM.length)) * Math.sin(broom.angle) * STEP
    }

    if (track.pictureHit) {
      picture.vy += GRAVITY * STEP
    }

    const edge = touchBox(book, LOOSE.width, LOOSE.height, { x: CASE_SIDE, y: CASE_TOP })

    if (edge) {
      contacts.push({
        body: book,
        other: null,
        at: { x: CASE_SIDE, y: CASE_TOP },
        ...edge,
        friction: 0.15,
        bounce: 0,
      })
    }

    for (const at of corners(book, LOOSE.width, LOOSE.height)) {
      if (at.x > CASE_SIDE + 1 && at.y > CASE_TOP && at.y < CASE_TOP + 1.5) {
        contacts.push({
          body: book,
          other: null,
          at,
          normal: { x: 0, y: -1 },
          depth: at.y - CASE_TOP,
          friction: 0.15,
          bounce: 0,
        })
      } else if (at.x > CASE_SIDE && at.y > CASE_TOP + 1) {
        contacts.push({
          body: book,
          other: null,
          at,
          normal: { x: -1, y: 0 },
          depth: at.x - CASE_SIDE,
          friction: 0.1,
          bounce: 0.1,
        })
      }

      if (at.y > FLOOR + 2) {
        contacts.push({
          body: book,
          other: null,
          at,
          normal: { x: 0, y: -1 },
          depth: at.y - FLOOR - 2,
          friction: 0.5,
          bounce: 0.15,
        })
      }
    }

    const tip = toWorld(broom, 0, -BROOM.length)
    const wedge = track.bookLands ? null : touchBox(book, LOOSE.width, LOOSE.height, tip)

    if (wedge) {
      contacts.push({ body: book, other: broom, at: tip, ...wedge, friction: 0.1, bounce: 0.1 })
    }

    if (tip.y > FLOOR - 0.5) {
      contacts.push({
        body: broom,
        other: null,
        at: tip,
        normal: { x: 0, y: -1 },
        depth: tip.y - FLOOR + 0.5,
        friction: 0,
        bounce: 0.25,
      })
    }

    const hit = touchBox(picture, PICTURE.width, PICTURE.height, tip)

    if (broom.angle > 0 && tip.x > CASE_SIDE - 0.5) {
      contacts.push({
        body: broom,
        other: null,
        at: tip,
        normal: { x: -1, y: 0 },
        depth: tip.x - CASE_SIDE + 0.5,
        friction: 0,
        bounce: 0.2,
      })
    }

    if (hit) {
      contacts.push({ body: picture, other: broom, at: tip, ...hit, friction: 0.2, bounce: 0.1 })
    }

    for (const at of corners(picture, PICTURE.width, PICTURE.height)) {
      const lean = touchHandle(broom, at)

      if (lean) {
        contacts.push({ body: picture, other: broom, at, ...lean, friction: 0.2, bounce: 0 })
      }

      if (at.y > FLOOR) {
        contacts.push({
          body: picture,
          other: null,
          at,
          normal: { x: 0, y: -1 },
          depth: at.y - FLOOR,
          friction: 1,
          bounce: 0.15,
        })
      }

      if (at.y >= FLOOR) {
        track.pictureLands ||= time
      }
    }

    if (wedge) {
      track.bookHits ||= time
    }

    if (hit) {
      track.pictureHit ||= time
    }

    if (book.y > FLOOR - 4) {
      track.bookLands ||= time
    }

    if (tip.y > FLOOR - 1) {
      track.broomLands ||= time
    }

    if (picture.angle < -1.5) {
      track.pictureFlat ||= time
    }

    for (let pass = 0; pass < 6; pass++) {
      for (const contact of contacts) {
        resolve(contact, STEP)
      }
    }

    const bodies = [book, broom, picture]

    for (const body of bodies) {
      move(body, STEP)
    }

    if (count % STEPS_PER_FRAME === 0) {
      track.frames.push({ book: pose(book), broom: broom.angle, picture: pose(picture) })
    }
  }

  return track
}

const pose = ({ x, y, angle }: Pose): Pose => ({ x, y, angle })

export const FALL = simulate()

export function fallAt(time: number): Fall | undefined {
  return FALL.frames[clamp(Math.floor(time * FRAME_RATE), 0, FALL.frames.length - 1)]
}
