import { fillRect } from '#engine/pixel'
import { isSpinning, VACUUM_DOCK, VACUUM_FLOOR } from '../vacuum'
import type { World } from '../world'

type Ctx = CanvasRenderingContext2D

const LIGHT_ORBIT = 4

export function drawVacuumDock(ctx: Ctx): void {
  fillRect(ctx, '#8a90a0', VACUUM_DOCK - 9, VACUUM_FLOOR - 7, 3, 7)
}

export function drawVacuum(ctx: Ctx, world: World): void {
  const x = Math.round(world.vacuum.x)
  const spinning = isSpinning(world)

  fillRect(ctx, '#3a3e4a', x - 5, VACUUM_FLOOR - 2, 10, 2)
  fillRect(ctx, '#5a606e', x - 4, VACUUM_FLOOR - 3, 8, 1)

  if (spinning) {
    drawTurningLight(ctx, x, world.vacuum.turn)
  } else {
    const lampColor = x > VACUUM_DOCK ? '#3ae89a' : '#ffb84a'

    fillRect(ctx, lampColor, x, VACUUM_FLOOR - 3, 1, 1)
  }
}

function drawTurningLight(ctx: Ctx, x: number, turn: number): void {
  const angle = turn * Math.PI * 2

  if (Math.sin(angle) < -0.1) {
    return
  }

  fillRect(ctx, '#3ae89a', x - 0.5 + Math.cos(angle) * LIGHT_ORBIT, VACUUM_FLOOR - 2, 1, 1)
}
