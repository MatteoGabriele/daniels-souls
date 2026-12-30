import { describe, expect, it } from 'vite-plus/test'
import {
  boxBody,
  boxOf,
  corners,
  createTilePhysics,
  overlaps,
  resolve,
  toLocal,
  toWorld,
  type Body,
  type TileKind,
} from './index.ts'

const KINDS: Record<string, TileKind> = { '#': 'solid', '=': 'platform' }
const ROOM = ['........', '#.......', '#...==..', '#......#', '########']
const isOpen = (): boolean => false
const STEP = 1 / 60

const physics = createTilePhysics({
  columns: 8,
  rows: ROOM.length,
  tileSize: 16,
  gravity: 980,
  maxFallSpeed: 430,
  kindAt: (col, row) => KINDS[ROOM[row]?.[col] ?? ''] ?? 'empty',
})

const bodyAt = (x: number, y: number, speed: Partial<Body> = {}): Body => ({
  x,
  y,
  width: 8,
  height: 14,
  vx: 0,
  vy: 0,
  onGround: false,
  hitWall: 0,
  ...speed,
})

function run(body: Body, steps: number, keepSpeed = 0): Body {
  for (let step = 0; step < steps; step++) {
    if (keepSpeed) {
      body.vx = keepSpeed
    }

    physics.stepBody(body, STEP, isOpen)
  }

  return body
}

describe('stepBody', () => {
  it('drops a body to the floor', () => {
    expect(run(bodyAt(40, 20), 60)).toMatchObject({ y: 64, vy: 0, onGround: true })
  })

  it('stops a body at a wall', () => {
    const body = run(bodyAt(90, 64), 60, 80)

    expect(body.hitWall).toBe(1)
    expect(body.x).toBeCloseTo(108, 1)
  })

  it('lets a body go up through a platform and stand on it', () => {
    const body = bodyAt(80, 64, { vy: -300 })

    expect(run(body, 60)).toMatchObject({ y: 32, onGround: true })
    expect(physics.isOnPlatform(body, isOpen)).toBe(true)
  })

  it('stops a rising body at a ceiling', () => {
    const body = bodyAt(56, 64, { vy: -300 })

    physics.stepBody(body, STEP, (_, row) => row === 2)
    expect(body).toMatchObject({ y: 62, vy: 0 })
  })

  it('ignores gravity when it is off', () => {
    const body = bodyAt(40, 20)

    physics.stepBody(body, STEP, isOpen, false)
    expect(body.y).toBe(20)
  })

  it('limits the fall speed', () => {
    const body = bodyAt(40, 0, { vy: 420 })

    physics.stepBody(body, STEP, isOpen)
    expect(body.vy).toBe(430)
  })
})

describe('the floor tests', () => {
  it('treats the sides of the map as walls and the top as open', () => {
    expect([
      physics.isSolid(-1, 1, isOpen),
      physics.isSolid(8, 1, isOpen),
      physics.isSolid(2, -1, isOpen),
    ]).toEqual([true, true, false])
  })

  it('uses the moving obstacles', () => {
    expect(physics.isSolid(3, 1, (col) => col === 3)).toBe(true)
  })

  it('finds a floor below and ahead', () => {
    expect(physics.hasFloorBelow({ x: 80, y: 32 }, isOpen)).toBe(true)
    expect(physics.hasFloorAhead(bodyAt(88, 32), 1, isOpen)).toBe(true)
    expect(physics.hasFloorAhead(bodyAt(92, 32), 1, isOpen)).toBe(false)
  })
})

describe('boxes', () => {
  it('measures a body from its feet', () => {
    expect(boxOf(bodyAt(40, 64))).toEqual({ left: 36, top: 50, right: 44, bottom: 64 })
  })

  it('does not count a shared edge as an overlap', () => {
    const box = { left: 0, top: 0, right: 10, bottom: 10 }

    expect(overlaps(box, { ...box, left: 9, right: 19 })).toBe(true)
    expect(overlaps(box, { ...box, left: 10, right: 20 })).toBe(false)
  })
})

describe('rigid bodies', () => {
  it('converts a point to the space of the body and back', () => {
    const body = { ...boxBody(10, 20, 8, 4, 1), angle: 0.7 }
    const { x, y } = toLocal(body, toWorld(body, 3, -1))

    expect(x).toBeCloseTo(3)
    expect(y).toBeCloseTo(-1)
  })

  it('gives the four corners of a box', () => {
    expect(corners(boxBody(0, 0, 8, 4, 1), 8, 4)).toEqual([
      { x: -4, y: -2 },
      { x: 4, y: -2 },
      { x: 4, y: 2 },
      { x: -4, y: 2 },
    ])
  })

  it('stops a body that falls on a fixed floor', () => {
    const body = { ...boxBody(0, 0, 8, 4, 1), vy: 5 }

    const contact = {
      body,
      other: null,
      at: { x: 0, y: 2 },
      normal: { x: 0, y: -1 },
      depth: 0,
      friction: 0.5,
      bounce: 0,
    }

    expect(resolve(contact, STEP)).toBeGreaterThan(0)
    expect(body.vy).toBeCloseTo(0)
  })
})
