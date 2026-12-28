import { addGlow, fillRect, noise } from '../pixel'

type Ctx = CanvasRenderingContext2D
interface Spot { x: number; y: number }

const ARCS = [0, 0.38]
const ARC_TIME = 0.15
const ARC_LENGTH = 9
const SPARK_COUNT = 9
const SPARK_GRAVITY = 150
const LONGEST = 1.5

export const isArcing = (age: number) => ARCS.some((at) => age >= at && age < at + ARC_TIME)

export function drawCrackle(ctx: Ctx, spot: Spot, age: number, seed: number, floor = Infinity): void {
  if (age < 0 || age > LONGEST) return
  for (const at of ARCS) {
    const time = age - at
    if (time < 0) continue
    if (time < ARC_TIME) drawArc(ctx, spot, time, seed + at * 9)
    drawSparks(ctx, spot, time, seed * 3 + at * 50, floor)
  }
}

function drawArc(ctx: Ctx, { x, y }: Spot, time: number, seed: number): void {
  const shape = Math.floor(time * 20) + seed
  let bend = x - 1
  for (let i = 0; i < ARC_LENGTH; i++) {
    bend += Math.round(noise(shape * 5.3 + i) * 2.4 - 1.2)
    fillRect(ctx, i % 3 ? '#9fdcff' : '#ffffff', bend, y - ARC_LENGTH + 1 + i, 1, 1)
  }
  fillRect(ctx, '#ffffff', x - 1, y, 2, 1)
  addGlow(ctx, 'rgba(120,195,255,.75)', x, y - 3, 20, 1 - time * 3)
}

function drawSparks(ctx: Ctx, spot: Spot, time: number, seed: number, floor: number): void {
  for (let i = 0; i < SPARK_COUNT; i++) {
    const lift = noise(seed + i * 2.3)
    const life = 0.45 + lift * 0.6
    if (time > life) continue
    const x = spot.x + (noise(seed + i * 7.1) - 0.5) * 34 * time
    const y = spot.y - lift * 14 * time + (SPARK_GRAVITY / 2) * time * time
    if (y >= floor) continue
    const isHot = time < life * 0.45
    fillRect(ctx, isHot ? (i % 3 ? '#bfe8ff' : '#ffffff') : i % 2 ? '#ffd860' : '#ff9a4a', x, y, 1, time > 0.25 ? 2 : 1)
  }
}
