import type { Blocked } from '#engine/physics'
import { sounds } from './audio/sounds'
import { TILE } from './constants'
import type { Enemy, Shot } from './entities'
import { isSolid } from './physics'
import { burst, type World } from './world'

const MOUTH = { x: 26, y: 36 }
const SPEED = { least: 55, spread: 105 }
const RISE = { least: 95, spread: 50 }
const GRAVITY = 230
const LIE_TIME = 0.8
const CREAM = ['#ece4d2', '#d6ccba', '#a0c4d8']

export const isPaper = ({ paper }: Shot) => paper !== undefined

export function spitPaper(world: World, { x, y, facing }: Enemy, count: number): void {
  for (let i = 0; i < count; i++) {
    world.shots.push({
      x: x + facing * MOUTH.x,
      y: y - MOUTH.y,
      vx: facing * (SPEED.least + ((i + Math.random()) / count) * SPEED.spread),
      vy: -RISE.least - Math.random() * RISE.spread,
      gravity: GRAVITY,
      time: 0,
      paper: i % 2 ? 'page' : 'wad',
    })
  }

  sounds.paperSpit()
}

export function layPaper(shot: Shot, blocked: Blocked): boolean {
  const row = Math.floor(shot.y / TILE)

  if (isSolid(Math.floor(shot.x / TILE), row - 1, blocked)) {
    return false
  }

  Object.assign(shot, { y: row * TILE, vx: 0, vy: 0, gravity: 0, liesUntil: shot.time + LIE_TIME })

  return true
}

export function tearPaper(world: World, { x, y }: Shot): void {
  CREAM.forEach((color) => burst(world, x, y - 5, color, 4, 60, 260))
  sounds.prTear()
}
