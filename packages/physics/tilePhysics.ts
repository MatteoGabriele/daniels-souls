export type TileKind = 'empty' | 'solid' | 'platform'

export interface TileMap {
  columns: number
  rows: number
  tileSize: number
  /** The speed that a body gets in one second, in pixels per second. */
  gravity: number
  maxFallSpeed: number
  /** Returns the kind of a tile. A body can go up through a platform and can stand on it. */
  kindAt: (col: number, row: number) => TileKind
}

export interface Body {
  /** The center of the body. */
  x: number
  /** The feet of the body. */
  y: number
  width: number
  height: number
  vx: number
  vy: number
  onGround: boolean
  /** The direction of the wall that stopped the body, or 0. */
  hitWall: number
}

/** Tells if a moving obstacle, like a closed gate, makes the tile solid now. */
export type Blocked = (col: number, row: number) => boolean

export interface TilePhysics {
  isSolid: (col: number, row: number, blocked: Blocked) => boolean
  isPlatform: (col: number, row: number) => boolean
  isFloor: (col: number, row: number, blocked: Blocked) => boolean
  isOnPlatform: (body: Body, blocked: Blocked) => boolean
  hasFloorBelow: (spot: Pick<Body, 'x' | 'y'>, blocked: Blocked) => boolean
  hasFloorAhead: (body: Body, direction: number, blocked: Blocked) => boolean
  stepBody: (body: Body, seconds: number, blocked: Blocked, hasGravity?: boolean) => void
}

const WALL_GAP = 0.01
const LANDING_MARGIN = 0.5
const LOOK_AHEAD = 2

export function createTilePhysics({
  columns,
  rows,
  tileSize,
  gravity,
  maxFallSpeed,
  kindAt,
}: TileMap): TilePhysics {
  const tileOf = (position: number): number => Math.floor(position / tileSize)

  function isSolid(col: number, row: number, blocked: Blocked): boolean {
    if (col < 0 || col >= columns) {
      return true
    }

    if (row < 0 || row >= rows) {
      return false
    }

    return kindAt(col, row) === 'solid' || blocked(col, row)
  }

  function isPlatform(col: number, row: number): boolean {
    return kindAt(col, row) === 'platform'
  }

  function isFloor(col: number, row: number, blocked: Blocked): boolean {
    return isSolid(col, row, blocked) || isPlatform(col, row)
  }

  function isOnPlatform(body: Body, blocked: Blocked): boolean {
    const row = tileOf(body.y + 1)
    const half = body.width / 2 - 1
    const feet = [body.x - half, body.x + half]
    const cols = feet.map(tileOf)

    const touchesPlatform = cols.some((col) => isPlatform(col, row))
    const touchesSolid = cols.some((col) => isSolid(col, row, blocked))

    return touchesPlatform && !touchesSolid
  }

  function hasFloorBelow({ x, y }: Pick<Body, 'x' | 'y'>, blocked: Blocked): boolean {
    const col = tileOf(x)

    const firstRow = tileOf(y + 1) + 1

    for (let row = firstRow; row < rows; row++) {
      if (isFloor(col, row, blocked)) {
        return true
      }
    }

    return false
  }

  function hasFloorAhead(body: Body, direction: number, blocked: Blocked): boolean {
    return isFloor(
      tileOf(body.x + direction * (body.width / 2 + LOOK_AHEAD)),
      tileOf(body.y + 1),
      blocked,
    )
  }

  function moveAcross(body: Body, seconds: number, blocked: Blocked): void {
    const nextX = body.x + body.vx * seconds
    const direction = Math.sign(body.vx)

    body.hitWall = 0

    if (direction !== 0) {
      const half = body.width / 2
      const col = tileOf(nextX + direction * half)
      const topRow = tileOf(body.y - body.height + 1)
      const bottomRow = tileOf(body.y - 1)

      for (let row = topRow; row <= bottomRow; row++) {
        if (!isSolid(col, row, blocked)) {
          continue
        }

        const wallLeft = col * tileSize
        const wallRight = (col + 1) * tileSize

        if (direction > 0) {
          body.x = wallLeft - half - WALL_GAP
        } else {
          body.x = wallRight + half + WALL_GAP
        }

        body.vx = 0
        body.hitWall = direction

        return
      }
    }

    body.x = nextX
  }

  function fall(body: Body, nextY: number, cols: [number, number], blocked: Blocked): void {
    const row = tileOf(nextY)
    const top = row * tileSize

    for (let col = cols[0]; col <= cols[1]; col++) {
      const landsOnPlatform = isPlatform(col, row) && body.y <= top + LANDING_MARGIN

      if (!isSolid(col, row, blocked) && !landsOnPlatform) {
        continue
      }

      body.y = top
      body.vy = 0
      body.onGround = true

      return
    }

    body.y = nextY
  }

  function rise(body: Body, nextY: number, cols: [number, number], blocked: Blocked): void {
    const row = tileOf(nextY - body.height)

    for (let col = cols[0]; col <= cols[1]; col++) {
      if (!isSolid(col, row, blocked)) {
        continue
      }

      body.y = (row + 1) * tileSize + body.height
      body.vy = 0

      return
    }

    body.y = nextY
  }

  function moveUpOrDown(body: Body, seconds: number, blocked: Blocked): void {
    const half = body.width / 2
    const cols: [number, number] = [tileOf(body.x - half + 1), tileOf(body.x + half - 1)]
    const nextY = body.y + body.vy * seconds

    body.onGround = false

    if (body.vy >= 0) {
      fall(body, nextY, cols, blocked)
    } else {
      rise(body, nextY, cols, blocked)
    }
  }

  function stepBody(body: Body, seconds: number, blocked: Blocked, hasGravity = true): void {
    if (hasGravity) {
      body.vy = Math.min(body.vy + gravity * seconds, maxFallSpeed)
    }

    moveAcross(body, seconds, blocked)
    moveUpOrDown(body, seconds, blocked)
  }

  return { isSolid, isPlatform, isFloor, isOnPlatform, hasFloorBelow, hasFloorAhead, stepBody }
}
