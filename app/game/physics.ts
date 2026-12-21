import { COLS, GRAVITY, MAX_FALL_SPEED, ROWS, TILE } from './constants'
import { arena, tileAt } from './level'

export interface Body {
  x: number
  y: number
  width: number
  height: number
  vx: number
  vy: number
  onGround: boolean
  hitWall: number
}

export interface Box {
  left: number
  top: number
  right: number
  bottom: number
}

export function isSolid(col: number, row: number, gatesClosed: boolean): boolean {
  if (col < 0 || col >= COLS) return true
  if (row < 0 || row >= ROWS) return false
  if (tileAt(col, row) === '#') return true
  return gatesClosed && (col === arena.left || col === arena.right) && row < ROWS - 2
}

function isOneWay(col: number, row: number): boolean {
  return tileAt(col, row) === '='
}

export function isFloor(col: number, row: number, gatesClosed: boolean): boolean {
  return isSolid(col, row, gatesClosed) || isOneWay(col, row)
}

export function stepBody(body: Body, dt: number, gatesClosed: boolean, gravity = true): void {
  if (gravity) body.vy = Math.min(body.vy + GRAVITY * dt, MAX_FALL_SPEED)
  moveHorizontally(body, dt, gatesClosed)
  moveVertically(body, dt, gatesClosed)
}

function moveHorizontally(body: Body, dt: number, gatesClosed: boolean): void {
  const half = body.width / 2
  const topRow = Math.floor((body.y - body.height + 1) / TILE)
  const bottomRow = Math.floor((body.y - 1) / TILE)
  let nextX = body.x + body.vx * dt
  body.hitWall = 0
  if (body.vx !== 0) {
    const direction = Math.sign(body.vx)
    const col = Math.floor((nextX + direction * half) / TILE)
    for (let row = topRow; row <= bottomRow; row++) {
      if (!isSolid(col, row, gatesClosed)) continue
      nextX = direction > 0 ? col * TILE - half - 0.01 : (col + 1) * TILE + half + 0.01
      body.vx = 0
      body.hitWall = direction
      break
    }
  }
  body.x = nextX
}

function moveVertically(body: Body, dt: number, gatesClosed: boolean): void {
  const half = body.width / 2
  const leftCol = Math.floor((body.x - half + 1) / TILE)
  const rightCol = Math.floor((body.x + half - 1) / TILE)
  let nextY = body.y + body.vy * dt
  body.onGround = false
  for (let col = leftCol; col <= rightCol; col++) {
    if (body.vy >= 0) {
      const row = Math.floor(nextY / TILE)
      const landsOnPlatform = isOneWay(col, row) && body.y <= row * TILE + 0.5
      if (isSolid(col, row, gatesClosed) || landsOnPlatform) {
        nextY = row * TILE
        body.vy = 0
        body.onGround = true
        break
      }
    } else {
      const row = Math.floor((nextY - body.height) / TILE)
      if (isSolid(col, row, gatesClosed)) {
        nextY = (row + 1) * TILE + body.height
        body.vy = 0
        break
      }
    }
  }
  body.y = nextY
}

export function hasFloorAhead(body: Body, direction: number, gatesClosed: boolean): boolean {
  const col = Math.floor((body.x + direction * (body.width / 2 + 2)) / TILE)
  const row = Math.floor((body.y + 1) / TILE)
  return isFloor(col, row, gatesClosed)
}

export function boxOf(body: Body): Box {
  return { left: body.x - body.width / 2, top: body.y - body.height, right: body.x + body.width / 2, bottom: body.y }
}

export function overlaps(a: Box, b: Box): boolean {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
}
