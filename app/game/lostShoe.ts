import { crabPerch, loftHatch, type Point } from './level'
import { swellAt, waterLevel } from './tankWater'
import type { World } from './world'

const DRY_SPOT: Point = { x: crabPerch.x + 40, y: loftHatch.y }
const FLOAT_X = crabPerch.x + 21
const DRAUGHT = 3

export const isShoeOut = ({ save, tankGlass: { end } }: World) =>
  save.crabDefeated && (!end || end.landedAt !== null)

export const shoeSpot = ({ tankGlass: { end } }: World): Point =>
  end?.shoe ? { x: end.shoe.target, y: loftHatch.y } : DRY_SPOT

export const floatingShoe = (world: World): Point => ({
  x: FLOAT_X,
  y: waterLevel(world) + swellAt(FLOAT_X, world.clock) + DRAUGHT,
})
