import { sounds } from './audio/sounds'
import { isBroken } from './breakables'
import { TILE } from './constants'
import {
  denVent,
  DUCT,
  grilleSpot,
  rackHatch,
  RETURN_DUCT,
  serviceGrille,
  type Point,
} from './level'
import { climbOut } from './rackExit'
import { isVentClear } from './veil'
import type { World } from './world'

export interface Passage extends Point {
  side: number
  leadsTo: number
  isOpen?: (world: World) => boolean
  onArrive?: (world: World) => void
}

const NO_WALL = 0
const HALF_BODY = 4
const REACH = 3
const STEP_IN = 6
const DUCT_FLOOR = DUCT.floorRow * TILE
const RETURN_FLOOR = RETURN_DUCT.floorRow * TILE
const HATCH_REACH = 12

const PASSAGES: Passage[] = [
  {
    x: grilleSpot.x - HALF_BODY,
    y: grilleSpot.y,
    side: 1,
    leadsTo: 1,
    isOpen: (world) => isBroken(world, 'grille'),
  },
  { x: (DUCT.left + 1) * TILE + HALF_BODY, y: DUCT_FLOOR, side: -1, leadsTo: 0 },
  { x: DUCT.exit * TILE - HALF_BODY, y: DUCT_FLOOR, side: 1, leadsTo: 3 },
  { x: serviceGrille.x + HALF_BODY, y: serviceGrille.y, side: -1, leadsTo: 2 },
  { x: denVent.x + HALF_BODY, y: denVent.y, side: -1, leadsTo: 5, isOpen: isVentClear },
  { x: RETURN_DUCT.exit * TILE - HALF_BODY, y: RETURN_FLOOR, side: 1, leadsTo: 4 },
  { x: (RETURN_DUCT.left + 1) * TILE + HALF_BODY, y: RETURN_FLOOR, side: -1, leadsTo: 7 },
  { x: rackHatch.x, y: rackHatch.y, side: NO_WALL, leadsTo: 6, onArrive: climbOut },
]

export function stepThroughPassage(world: World): void {
  const player = world.player

  if (!player.onGround || player.knockedBack || player.attack || player.healTime > 0) {
    return
  }

  const passage = PASSAGES.find(({ x, y, side }) => {
    return (
      side !== NO_WALL &&
      player.hitWall === side &&
      Math.abs(player.x - x) < REACH &&
      Math.abs(player.y - y) < 2
    )
  })

  if (passage && passage.isOpen?.(world) !== false) {
    crawlThrough(world, passage)
  }
}

export const isNearRackHatch = ({ save, player }: World) => {
  return (
    save.rackOpen &&
    player.onGround &&
    Math.abs(player.x - rackHatch.x) < HATCH_REACH &&
    Math.abs(player.y - rackHatch.y) < 2
  )
}

export function enterRackHatch(world: World): void {
  const passage = PASSAGES.find(({ side }) => side === NO_WALL)

  if (passage && world.player.healTime <= 0) {
    crawlThrough(world, passage)
  }
}

function crawlThrough(world: World, passage: Passage): void {
  const target = PASSAGES[passage.leadsTo]

  if (!target) {
    return
  }

  world.crossing = {
    target: { x: target.x - target.side * STEP_IN, y: target.y },
    time: 0,
    onArrive: target.onArrive,
  }

  world.hud.prompt = ''
  Object.assign(world.player, { vx: 0, vy: 0, attack: null, dashTime: 0, trail: [] })
  sounds.crawl()
}
