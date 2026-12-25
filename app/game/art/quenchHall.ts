import { ROWS, TILE, VIEW_WIDTH } from '../constants'
import { QUENCH, QUENCH_DOOR_COLS } from '../level'
import { drawSprite, fillRect, mixColor, recolor, type SpriteRows } from '../pixel'
import { createCanvas } from './backdrop'
import { drawTankWater } from './foundry/stages'
import { MODEL_LOOKS } from './agentModels'
import { drawStairTower, type Masonry } from './stairTower'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE
const TOP = 2 * TILE
const TANK_SCALE = 1.45
const PIPE = { body: '#4a6a74', light: '#8ab0ba', dark: '#22343c' }
const TOWER_STONE: Masonry = { fill: '#34464e', light: '#5a727c', dark: '#1c2a30', joint: '#26363e' }
const TOWER_REACH = 26
const COLS_OF_TANKS = [297, 310, 315, 320]
export const QUENCH_TANKS = COLS_OF_TANKS.map((col) => col * TILE + 8)
const SLEEPING_LEGS: SpriteRows = ['...pp.pp..', '...pp.pp..', '...pp.pp..', '....p..p..']
const SLEEPER_KEYS = { ...MODEL_LOOKS.autocompleter.calm, k: '#2a4a54', g: '#2a4a54' }
const dim = (color: string) => mixColor(color, '#0a1820', 0.32)
let sleeper: HTMLCanvasElement | undefined

export function drawQuenchHall(ctx: Ctx): void {
  const left = (QUENCH.left + 1) * TILE
  const right = QUENCH.right * TILE
  fillRect(ctx, PIPE.body, left, TOP + 6, right - left, 5)
  fillRect(ctx, PIPE.light, left, TOP + 6, right - left, 1)
  fillRect(ctx, PIPE.dark, left, TOP + 10, right - left, 1)
  for (const x of QUENCH_TANKS) {
    fillRect(ctx, PIPE.body, x - 2, TOP + 11, 4, FLOOR - TOP - 60)
    fillRect(ctx, PIPE.light, x - 2, TOP + 11, 1, FLOOR - TOP - 60)
    fillRect(ctx, PIPE.light, x - 4, TOP + 12, 8, 2)
  }
  const leftDoor = QUENCH_DOOR_COLS.left * TILE + 8
  const rightDoor = QUENCH_DOOR_COLS.right * TILE + 8
  drawStairTower(ctx, { left, right: leftDoor + TOWER_REACH, top: TOP, bottom: FLOOR }, TOWER_STONE)
  drawStairTower(ctx, { left: rightDoor - TOWER_REACH, right, top: TOP, bottom: FLOOR }, TOWER_STONE)
}

export function drawQuenchTanks(ctx: Ctx, clock: number, viewX: number): void {
  if (viewX + VIEW_WIDTH < QUENCH.left * TILE) return
  sleeper ??= bakeSleeper()
  for (const [i, x] of QUENCH_TANKS.entries()) drawTankWater(ctx, { x, floor: FLOOR, scale: TANK_SCALE, phase: i * 2.3 }, sleeper, dim, clock)
}

function bakeSleeper(): HTMLCanvasElement {
  const rows = [...MODEL_LOOKS.autocompleter.body, ...SLEEPING_LEGS]
  const [canvas, ctx] = createCanvas(rows[0]?.length ?? 1, rows.length)
  drawSprite(ctx, rows, recolor(SLEEPER_KEYS, '#7a98a0'), 0, 0)
  return canvas
}
