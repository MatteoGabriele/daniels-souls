import { sounds } from './audio/sounds'
import { isBroken } from './breakables'
import { TILE } from './constants'
import { DUCT, grilleSpot, serviceGrille, type Point } from './level'
import type { World } from './world'

export interface Passage extends Point {
  side: number
  leadsTo: number
}

const HALF_BODY = 4
const REACH = 3
const STEP_IN = 6
const DUCT_FLOOR = DUCT.floorRow * TILE

export const PASSAGES: Passage[] = [
  { x: grilleSpot.x - HALF_BODY, y: grilleSpot.y, side: 1, leadsTo: 1 },
  { x: (DUCT.left + 1) * TILE + HALF_BODY, y: DUCT_FLOOR, side: -1, leadsTo: 0 },
  { x: DUCT.exit * TILE - HALF_BODY, y: DUCT_FLOOR, side: 1, leadsTo: 3 },
  { x: serviceGrille.x + HALF_BODY, y: serviceGrille.y, side: -1, leadsTo: 2 },
]

export function stepThroughPassage(world: World): void {
  const player = world.player
  if (!player.onGround || player.knockedBack || player.attack || player.healTime > 0 || !isBroken(world, 'grille')) return
  const passage = PASSAGES.find(({ x, y, side }) => player.hitWall === side && Math.abs(player.x - x) < REACH && Math.abs(player.y - y) < 2)
  const target = passage && PASSAGES[passage.leadsTo]
  if (!target) return
  world.crossing = { target: { x: target.x - target.side * STEP_IN, y: target.y }, time: 0 }
  world.hud.prompt = ''
  Object.assign(player, { vx: 0, vy: 0, attack: null, dashTime: 0, trail: [] })
  sounds.crawl()
}
