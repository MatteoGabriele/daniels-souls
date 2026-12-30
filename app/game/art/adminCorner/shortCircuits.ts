import { SHORT_CIRCUITS } from '../../shortCircuit'
import { drawCrackle, isArcing } from '../crackle'
import { FLOOR } from './layout'

export const powerDip = (time: number): number =>
  Number(SHORT_CIRCUITS.some(({ at }) => isArcing(time - at)))

export function drawShortCircuits(ctx: CanvasRenderingContext2D, time: number): void {
  SHORT_CIRCUITS.forEach((spot, i) => drawCrackle(ctx, spot, time - spot.at, i * 7 + 3, FLOOR))
}
