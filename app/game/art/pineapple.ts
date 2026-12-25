import { type Point } from '../level'
import { fillEllipse, fillRect } from '../pixel'
import { drawHead, drawLocks } from './pineappleHead'

type Ctx = CanvasRenderingContext2D

export interface PineapplePose extends Point {
  turn: number
  talking: boolean
  clock: number
  wiggle: boolean
  gaze: -1 | 1
}

const HEIGHT = 27
const NECK = 12
const AROUND = 48
const FRUIT = [5, 6, 7, 7, 7, 7, 7, 7, 7, 7, 6, 5]
const SKIN = ['#7c4414', '#b8701e', '#e09a2c', '#f8c446', '#ffe07a']
const SCALE_SIZE = 6
const COLLAR = 2
const LEAVES = Array.from({ length: 9 }, (_, i) => {
  const offCenter = (i - 4) / 4
  return { angle: Math.PI + offCenter * 1.45, rise: Math.round(13 - 5 * Math.abs(offCenter) ** 1.5 - (i % 2) * 2), curl: i % 2 ? 3 : 1.5 }
})

export function drawPineapple(ctx: Ctx, pose: PineapplePose): void {
  const turning = pose.turn > 0 && pose.turn < 1
  const angle = Math.PI * (1 - pose.turn)
  const step = turning ? Math.floor(pose.turn * 8) % 2 : 0
  const x = Math.round(pose.x) + (pose.wiggle ? Math.round(Math.sin(pose.clock * 26)) : 0)
  const top = pose.y - HEIGHT - step
  const neck = top + NECK
  fillEllipse(ctx, x, pose.y, 7, 1, 'rgba(0,0,0,.5)')
  drawLeaves(ctx, x, neck, angle, false)
  drawLegs(ctx, x, pose.y, angle, step)
  const showsArms = pose.wiggle || pose.turn > 0
  if (showsArms) drawArms(ctx, x, neck + 1, angle, false)
  drawFruit(ctx, x, neck, angle)
  drawHead(ctx, x, top, angle, pose.talking && Math.floor(pose.clock * 9) % 2 === 0, turning ? null : pose.gaze)
  drawCollar(ctx, x, neck, angle)
  if (showsArms) drawArms(ctx, x, neck + 1, angle, true)
  drawLocks(ctx, x, neck, angle)
  drawLeaves(ctx, x, neck, angle, true)
}

export function drawPineappleProp(ctx: Ctx, x: number, y: number): void {
  const neck = y - FRUIT.length
  drawFruit(ctx, x, neck, Math.PI)
  drawCollar(ctx, x, neck, Math.PI)
  drawLeaves(ctx, x, neck, Math.PI, true)
}

function drawFruit(ctx: Ctx, x: number, top: number, angle: number): void {
  FRUIT.forEach((half, row) => drawRing(ctx, x, top + row, half, row, angle, false))
}

function drawCollar(ctx: Ctx, x: number, neck: number, angle: number): void {
  for (let row = 1; row <= COLLAR; row++) drawRing(ctx, x, neck - row, 6 - row, -row, angle, true)
  if (Math.cos(angle) < -0.3) drawRing(ctx, x, neck, 6, 0, angle, true)
}

function drawRing(ctx: Ctx, x: number, y: number, half: number, row: number, angle: number, backOnly: boolean): void {
  for (let dx = -half; dx <= half; dx++) {
    const across = dx / (half + 0.5)
    const turned = Math.asin(across) - angle
    if (backOnly && Math.cos(turned) > -0.1) continue
    const around = Math.round((turned / (Math.PI * 2)) * AROUND)
    const light = Math.abs(across) > 0.9 ? 1 : across > 0.55 ? 2 : 3
    fillRect(ctx, SKIN[Math.max(0, light + scaleRelief(around, row))] ?? '#000', x + dx, y, 1, 1)
  }
}

function scaleRelief(around: number, row: number): number {
  const down = (around + row + AROUND * 2) % SCALE_SIZE
  const up = (around - row + AROUND * 2) % SCALE_SIZE
  if (down === 0 || up === 0) return -2
  return down === 3 && up === 3 ? 1 : 0
}

function drawLeaves(ctx: Ctx, x: number, neck: number, angle: number, near: boolean): void {
  for (const leaf of LEAVES) {
    const at = leaf.angle + angle
    if (Math.cos(at) > 0.42 !== near) continue
    for (let step = 0; step <= leaf.rise; step++) {
      const along = step / leaf.rise
      const center = x + Math.sin(at) * (3.4 + leaf.curl * along ** 2)
      const width = along < 0.75 ? 3 : along < 0.92 ? 2 : 1
      const left = Math.round(center - width / 2)
      fillRect(ctx, near ? '#3c9a4c' : along > 0.85 ? '#6fcf62' : '#2f8444', left, neck - COLLAR - step, width, 1)
      if (near) fillRect(ctx, along > 0.8 ? '#8be070' : '#2a7a40', left + width - 1, neck - COLLAR - step, 1, 1)
    }
  }
}

function drawLegs(ctx: Ctx, x: number, y: number, angle: number, step: number): void {
  for (const side of [-1, 1]) {
    const foot = x + Math.round(Math.cos(angle) * side * 2.5)
    const up = step && side > 0 ? 1 : 0
    fillRect(ctx, '#5a6c94', foot - 1, y - 4, 3, 3 - up)
    fillRect(ctx, '#f2ece0', foot - 1 + Math.round(Math.sin(angle)), y - 1 - up, 3, 1)
  }
}

function drawArms(ctx: Ctx, x: number, top: number, angle: number, near: boolean): void {
  for (const side of [-1, 1]) {
    if (-Math.sin(angle) * side > 0.4 !== near) continue
    const out = Math.cos(angle) * side
    const shoulder = x + Math.round(out * 7.5)
    const left = shoulder - (out > 0 ? 0 : 1)
    fillRect(ctx, '#34407c', left, top, 2, 4)
    fillRect(ctx, '#4c5ca4', left + (out > 0 ? 1 : 0), top, 1, 1)
    fillRect(ctx, '#f0683a', left + (out > 0 ? 1 : 0), top + 2, 1, 1)
    fillRect(ctx, '#e8b088', left, top + 4, 2, 4)
    fillRect(ctx, '#c08860', left + (out > 0 ? 0 : 1), top + 5, 1, 3)
  }
}
