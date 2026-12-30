import { sounds } from './audio/sounds'
import type { Player } from './entities'
import { areaAt } from './level'
import type { World } from './world'

const CRAWL_SPEED = 40
const CRAWL_HEIGHT = 10
const STAND_HEIGHT = 18
const STEP_RATE = 9
const STEPS = 4

export const isCrawling = (player: Player) => areaAt(player.x) === 'duct'

export const crawlStep = (player: Player) => Math.floor(player.walkTime * STEP_RATE) % STEPS

export function fitBody(player: Player): void {
  player.height = isCrawling(player) ? CRAWL_HEIGHT : STAND_HEIGHT
}

export function updateCrawl(world: World, direction: number, dt: number): void {
  const player = world.player

  player.vx = direction * CRAWL_SPEED

  if (direction === 0) {
    return
  }

  player.facing = direction

  const before = crawlStep(player)

  player.walkTime += dt

  const step = crawlStep(player)

  if (step !== before && step % 2 === 0) {
    sounds.crawl()
  }
}
