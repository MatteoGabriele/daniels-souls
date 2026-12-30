import { sounds } from './audio/sounds'
import { isCrawling } from './crawl'
import { DUCT, DUCT_GRATE } from './level'
import { TILE } from './constants'
import { burst, type World } from './world'

export interface WebCurtain {
  x: number
  tornAt: number | null
}

export interface DuctLife {
  curtains: WebCurtain[]
  rat: { x: number; fleeing: boolean }
  hammerTimer: number
  tubeTime: number
}

const START = (DUCT.left + 1) * TILE
const EXIT = DUCT.exit * TILE
const CURTAINS = [START + 44, START + 126]
const RAT = { home: START + 170, scareRange: 42, speed: 95 }
const HAMMER = { gap: 1.5, range: 80, volume: 0.45 }
const FACE_REACH = 8
export const TUBE_CYCLE = 9
const TUBE_START = TUBE_CYCLE * 2 - 0.6

export const createDuctLife = (): DuctLife => ({
  curtains: CURTAINS.map((x) => ({ x, tornAt: null })),
  rat: { x: RAT.home, fleeing: false },
  hammerTimer: 0,
  tubeTime: TUBE_START,
})

export function updateDuctLife(world: World, dt: number): void {
  if (!isCrawling(world.player)) {
    return
  }

  world.ductLife.tubeTime += dt
  tearCurtains(world)
  updateRat(world, dt)
  hammerBelow(world, dt)
}

function tearCurtains(world: World): void {
  const { player, ductLife } = world

  for (const curtain of ductLife.curtains) {
    if (curtain.tornAt !== null || Math.abs(player.x - curtain.x) > FACE_REACH) {
      continue
    }

    curtain.tornAt = world.clock
    burst(world, curtain.x, player.y - 9, '#c8d0da', 14, 34, 50)
    sounds.webTear()
  }
}

function updateRat(world: World, dt: number): void {
  const { rat } = world.ductLife

  if (rat.fleeing) {
    if (rat.x < EXIT) {
      rat.x += RAT.speed * dt
    }

    return
  }

  if (Math.abs(world.player.x - rat.x) > RAT.scareRange) {
    return
  }

  rat.fleeing = true
  sounds.ratSqueak()
}

function hammerBelow(world: World, dt: number): void {
  const { player, ductLife } = world

  ductLife.hammerTimer -= dt

  if (ductLife.hammerTimer > 0) {
    return
  }

  ductLife.hammerTimer = HAMMER.gap

  const distance = Math.abs(player.x - DUCT_GRATE.x - DUCT_GRATE.width / 2)

  if (distance < HAMMER.range) {
    sounds.anvil(HAMMER.volume * (1 - distance / HAMMER.range))
  }
}
