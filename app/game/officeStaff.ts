import { BACK_ROWS, parallaxShift } from './art/backRowLayout'
import { OFFICE_LEFT, OFFICE_RIGHT } from './art/officeRoom'
import { DESKS } from './art/seatedAgent'
import { viewport } from './viewport'

export interface OfficeWorker {
  id: string
  screenX: number
  scale: number
}

export function visibleWorkers(viewX: number): OfficeWorker[] {
  const left = Math.max(viewX, OFFICE_LEFT)
  const right = Math.min(viewX + viewport.width, OFFICE_RIGHT)

  const rows = [
    { desks: DESKS, scale: 1, shift: 0 },
    ...BACK_ROWS.map(({ desks, scale, factor }) => ({
      desks,
      scale,
      shift: parallaxShift(factor, viewX),
    })),
  ]

  const workers = rows.flatMap(({ desks, scale, shift }) => {
    const rowWorkers = desks.flatMap((desk) => {
      const x = desk.x + shift

      if (x < left || x > right) {
        return []
      }

      return [{ id: `${scale}/${desk.x}`, screenX: (x - viewX) / viewport.width, scale }]
    })

    return rowWorkers
  })

  return workers
}
