import { fillRect, type Palette } from '#engine/pixel'

export interface Wind {
  strength: number
  clock: number
}

const LOCKS = [
  { row: 1, edge: 2 },
  { row: 2, edge: 1 },
  { row: 3, edge: 1 },
  { row: 4, edge: 2 },
]

export const tuftShift = (wind: Wind | null, row: number) =>
  wind ? Math.round(wind.strength * (2 - row)) : 0

export function drawBlownLocks(
  ctx: CanvasRenderingContext2D,
  palette: Palette,
  left: number,
  top: number,
  { strength, clock }: Wind,
): void {
  for (const [i, { row, edge }] of LOCKS.entries()) {
    const flutter = Math.sin(clock * 15 + i * 1.9)
    const length = Math.round(strength * (2.4 + flutter))

    for (let along = 1; along <= length; along++) {
      const isFluttering = along > 1 && flutter > 0.2
      const lift = isFluttering ? 1 : 0
      const hairColor = along === length ? palette.h : palette.H

      fillRect(ctx, hairColor ?? '#4e3220', left + edge - along, top + row - lift, 1, 1)
    }
  }
}
