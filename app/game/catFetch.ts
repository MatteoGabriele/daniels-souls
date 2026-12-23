import { sounds } from './audio/sounds'
import type { Cat } from './cat'
import { pawDust } from './catFx'
import type { Essence } from './entities'
import { burst, type World } from './world'

const FETCH_RANGE = 120
const FETCH_HEIGHT = 64
const TOUCH_WIDTH = 7
const TOUCH_HEIGHT = 12
const FETCH_LIMIT = 3
const GIVE_UP_REST = 5
const FLY_SPEED = 190
const FLY_GAIN = 6
const FUR = '#f2f0ea'

const isDropped = (essence: Essence) => essence.onGround && !essence.fetched && essence.cacheKey === null

export function findSoul(world: World, cat: Cat): Essence | undefined {
  if (cat.fetchRest > 0) return undefined
  const player = world.player
  let best: Essence | undefined
  for (const essence of world.essences) {
    if (!isDropped(essence)) continue
    if (Math.abs(essence.x - player.x) > FETCH_RANGE || Math.abs(essence.y - cat.y) > FETCH_HEIGHT) continue
    if (!best || Math.abs(essence.x - cat.x) < Math.abs(best.x - cat.x)) best = essence
  }
  return best
}

export function updateFetch(world: World, cat: Cat, dt: number): void {
  cat.fetchRest -= dt
  const soul = findSoul(world, cat)
  cat.fetchTime = soul ? cat.fetchTime + dt : 0
  if (cat.fetchTime > FETCH_LIMIT) {
    cat.fetchTime = 0
    cat.fetchRest = GIVE_UP_REST
  }
  for (const essence of world.essences) {
    if (isDropped(essence) && Math.abs(essence.x - cat.x) < TOUCH_WIDTH && Math.abs(essence.y - cat.y) < TOUCH_HEIGHT) bat(world, cat, essence)
  }
}

function bat(world: World, cat: Cat, essence: Essence): void {
  essence.fetched = true
  essence.onGround = false
  cat.fetchTime = 0
  cat.facing = Math.sign(world.player.x - cat.x) || cat.facing
  sounds.catHop()
  pawDust(world, cat.x, cat.y)
  burst(world, essence.x, essence.y - 4, FUR, 3, 30)
}

export function flyToPlayer(world: World, essence: Essence, dt: number): void {
  const player = world.player
  const dx = player.x - essence.x
  const dy = player.y - 12 - essence.y
  const distance = Math.hypot(dx, dy) || 1
  const step = Math.min(distance, (FLY_SPEED + distance * FLY_GAIN) * dt)
  essence.x += (dx / distance) * step
  essence.y += (dy / distance) * step
}
