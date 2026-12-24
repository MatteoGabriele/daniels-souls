import { DOORWAYS, type Doorway } from '../doorways'
import { addGlow, drawText, fillEllipse, fillRect } from '../pixel'
import { BREAKABLES, type Crack } from '../breakables'

type Ctx = CanvasRenderingContext2D

const LIFT = { half: 24, door: 12, height: 30, top: 46 }
const IRON = { half: 9, height: 26 }

export function drawDoorFrames(ctx: Ctx): void {
  for (const door of DOORWAYS) {
    if (door.kind === 'lift') drawLiftCore(ctx, door)
    else drawIronDoor(ctx, door)
  }
}

function drawLiftCore(ctx: Ctx, { x, y }: Doorway): void {
  fillRect(ctx, '#3a3e4a', x - LIFT.half, LIFT.top, LIFT.half * 2, y - LIFT.top)
  fillRect(ctx, '#5a606c', x - LIFT.half, LIFT.top, 2, y - LIFT.top)
  fillRect(ctx, '#22252e', x + LIFT.half - 2, LIFT.top, 2, y - LIFT.top)
  for (let line = LIFT.top + 14; line < y - 40; line += 14) fillRect(ctx, '#2e323c', x - LIFT.half + 2, line, LIFT.half * 2 - 4, 1)
  fillRect(ctx, '#7a808c', x - LIFT.door - 2, y - LIFT.height - 2, LIFT.door * 2 + 4, LIFT.height + 2)
  fillRect(ctx, '#0a0c12', x - LIFT.door, y - LIFT.height, LIFT.door * 2, LIFT.height)
  fillRect(ctx, '#c8b070', x - LIFT.door + 2, y - LIFT.height + 2, LIFT.door * 2 - 4, LIFT.height - 2)
  fillRect(ctx, '#8a7a50', x - LIFT.door + 2, y - 12, LIFT.door * 2 - 4, 1)
}

function drawIronDoor(ctx: Ctx, { x, y }: Doorway): void {
  const top = y - IRON.height
  fillEllipse(ctx, x, top, IRON.half + 3, 7, '#8a7a72')
  fillRect(ctx, '#8a7a72', x - IRON.half - 3, top, IRON.half * 2 + 7, IRON.height)
  fillEllipse(ctx, x, top + 1, IRON.half, 5, '#0a0a10')
  fillRect(ctx, '#0a0a10', x - IRON.half, top, IRON.half * 2 + 1, IRON.height)
  for (let step = 0; step < 5; step++) fillRect(ctx, step % 2 ? '#2a4a54' : '#3a6a74', x - 7 + step, y - 3 - step * 3, 15 - step * 2, 2)
}

export function drawDoorLights(ctx: Ctx, clock: number, liftOpen: boolean, crack: Crack): void {
  for (const door of DOORWAYS) {
    if (door.kind === 'iron') addGlow(ctx, 'rgba(80,220,230,.4)', door.x, door.y - 12, 16, 0.6 + Math.sin(clock * 2) * 0.1)
  }
  if (liftOpen) addGlow(ctx, 'rgba(255,210,120,.4)', BREAKABLES.lift.x, BREAKABLES.lift.y - 14, 22, 0.7)
  else drawJammedLift(ctx, clock, crack)
}

function drawJammedLift(ctx: Ctx, clock: number, crack: Crack): void {
  const { x, y } = BREAKABLES.lift
  const top = y - LIFT.height
  const jolt = clock - crack.joltAt < 0.15 ? 1 : 0
  const gap = 1 + crack.hits
  fillRect(ctx, '#4a505c', x - LIFT.door, top, LIFT.door - gap + jolt, LIFT.height)
  fillRect(ctx, '#424854', x + gap + jolt, top, LIFT.door - gap, LIFT.height)
  fillRect(ctx, '#6a7080', x - LIFT.door, top, 1, LIFT.height)
  fillRect(ctx, '#ffd890', x - gap + jolt, top + 1, gap * 2, LIFT.height - 1)
  addGlow(ctx, 'rgba(255,200,110,.35)', x, y - 14, 10, 0.5 + Math.sin(clock * 5) * 0.15)
  const lit = Math.floor(clock * 2) % 5 !== 0
  drawText(ctx, 'OUT OF', x - 11, top - 16, lit ? '#ff5a4a' : '#5a2420')
  drawText(ctx, 'ORDER', x - 10, top - 9, lit ? '#ff5a4a' : '#5a2420')
}
