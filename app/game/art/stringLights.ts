import { addGlow, fillRect } from '#engine/pixel'
import type { Point } from '../level'

type Ctx = CanvasRenderingContext2D

export interface StringLights {
  cord: Point[]
  bulbs: Point[]
}

const BULB_EVERY = 10
const CORD = '#141a16'

export function hangString(hooks: Point[], sag: number): StringLights {
  const cord = hooks.slice(1).flatMap((to, i) => {
    const from = hooks[i] ?? to
    const steps = Math.ceil(Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y)))

    const points = Array.from({ length: steps }, (_, step) => {
      const share = step / steps

      return {
        x: Math.round(from.x + (to.x - from.x) * share),
        y: Math.round(from.y + (to.y - from.y) * share + Math.sin(share * Math.PI) * sag),
      }
    })

    return points
  })

  return { cord, bulbs: cord.filter((_, i) => i % BULB_EVERY === BULB_EVERY - 3) }
}

export const joinStrings = (strings: StringLights[]): StringLights => ({
  cord: strings.flatMap(({ cord }) => cord),
  bulbs: strings.flatMap(({ bulbs }) => bulbs),
})

export function drawStringLights(ctx: Ctx, { cord, bulbs }: StringLights, clock: number): void {
  for (const { x, y } of cord) {
    fillRect(ctx, CORD, x, y, 1, 1)
  }

  bulbs.forEach(({ x, y }, i) => {
    fillRect(ctx, '#2c3a30', x, y + 1, 2, 1)
    fillRect(ctx, '#ffdc9c', x, y + 2, 2, 2)

    addGlow(
      ctx,
      'rgba(255,170,80,.5)',
      x + 1,
      y + 3,
      12,
      0.6 + Math.sin(clock * 1.1 + i * 2) * 0.08,
    )
  })
}
