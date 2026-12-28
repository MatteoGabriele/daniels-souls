import { sounds } from './audio/sounds'
import { gaitOf, isBigCat } from './catGait'
import { updateFetch } from './catFetch'
import { updateFollow } from './catFollow'
import { updateIdle, wakeFromRest } from './catIdle'
import { updateJump } from './catJump'
import { updatePlay, type Play } from './catPlay'
import type { Route } from './catRoute'
import { updateTap } from './catTap'
import { updateRide } from './catRide'
import { updatePlushPlay, type PlushPlay } from './crabPlush'
import { boardVacuum, landsOnVacuum, updateSpin } from './catVacuum'
import { isCrawling } from './crawl'
import { TILE, WORLD_HEIGHT } from './constants'
import type { Enemy, Essence } from './entities'
import { catSpot, isLava, LAVA_Y, vent, type Point } from './level'
import { isSolid, stepBody, type Body } from './physics'
import { isRising, riseTime, TOMB } from './rise'
import { startMonologue, type Line } from './monologue'
import { burst, type World } from './world'

export type CatMode = 'follow' | 'idle' | 'leap' | 'pounce' | 'ride' | 'rest' | 'play' | 'spin' | 'tap' | 'plush'
export type CatActivity = 'sit' | 'groom' | 'loaf' | 'stroll' | 'stretch'

export interface Cat extends Body {
  facing: number
  mode: CatMode
  then: 'follow' | 'idle'
  activity: CatActivity
  activityTime: number
  idleTime: number
  reaction: number
  strollX: number
  heel: number
  crouch: number
  landTime: number
  leapVx: number
  leapVy: number
  planWait: number
  perched: boolean
  restX: number
  struck: boolean
  cooldown: number
  stuckTime: number
  apartTime: number
  stride: number
  skidding: boolean
  fetchTime: number
  fetchRest: number
  skippedSouls: Essence[]
  route: Route | null
  mount: Enemy | null
  play: Play | null
  playRest: number
  toyTime: number
  vacuumTime: number
  vacuumRest: number
  plushPlay: PlushPlay | null
  plushTime: number
  plushRest: number
}

const LEASH = 240
const APART_HEIGHT = 40
const APART_WIDTH = 24
const APART_LIMIT = 4
const STUCK_LIMIT = 1.5
const STILL_SPEED = 20
const FUR = '#f2f0ea'
const PERCH_CHANCE = 0.5
const PERCH_HEIGHT = 17
const GRAVE_SIDE = 18
const BATTLE_GRAVE_SIDE = 40
const WAKE_DISTANCE = 24
const WAKE_LINES: Line[] = [
  { speaker: 'Daniel', text: 'Patak, is that you?' },
  { speaker: 'Patak', text: 'Mweaow.' },
  { speaker: 'Daniel', text: 'I agree.' },
]

export const createCat = (spot: Point): Cat => ({
  x: spot.x, y: spot.y, width: 8, height: 8, vx: 0, vy: 0, onGround: false, hitWall: 0,
  facing: 1, mode: 'follow', then: 'follow', activity: 'sit', activityTime: 0, idleTime: 0, reaction: 0, strollX: spot.x, heel: 16,
  crouch: 0, landTime: 0, leapVx: 0, leapVy: 0, planWait: 0, perched: false, restX: 0, struck: false, cooldown: 0, stuckTime: 0, apartTime: 0, stride: 0, skidding: false, fetchTime: 0, fetchRest: 0, skippedSouls: [], route: null, mount: null, play: null, playRest: 0, toyTime: 0, vacuumTime: 0, vacuumRest: 0, plushPlay: null, plushTime: 0, plushRest: 0,
})

export const isNearSleepingCat = (world: World) =>
  world.save.ventOpen && !world.save.hasCat && Math.abs(world.player.x - catSpot.x) < 16 && Math.abs(world.player.y - catSpot.y) < 8

export function wakeCat(world: World): void {
  world.save.hasCat = true
  world.cat = { ...createCat({ x: vent.x - 5, y: vent.y }), mode: 'leap', leapVx: -60, vx: -60, vy: -150, facing: -1 }
  sounds.catMeow()
  startMonologue(world, WAKE_LINES)
  burst(world, vent.x - 5, vent.y - 4, FUR, 6, 40)
}

export function restAtGrave(world: World): void {
  const cat = world.cat
  const rise = world.rise
  if (!cat || !rise) return
  const battle = isBigCat(world)
  const perched = !battle && Math.random() < PERCH_CHANCE
  const spot = perched ? { x: rise.x, y: rise.y - PERCH_HEIGHT } : { x: rise.x - (battle ? BATTLE_GRAVE_SIDE : GRAVE_SIDE), y: rise.y }
  Object.assign(cat, createCat(spot), { mode: 'rest', perched, restX: rise.x, onGround: true })
}

export function updateCat(world: World, dt: number): void {
  const cat = world.cat
  if (!cat || (isBigCat(world) && isCrawling(world.player))) return
  if (cat.mode === 'rest') {
    lounge(world, cat, dt)
    return
  }
  if (cat.mode === 'ride') {
    updateRide(world, cat)
    return
  }
  if (cat.mode === 'spin') {
    updateSpin(world, cat, dt)
    return
  }
  if (cat.mode === 'plush') {
    updatePlushPlay(world, cat, dt)
    return
  }
  cat.cooldown -= dt
  cat.planWait -= dt
  cat.landTime -= dt
  cat.playRest -= dt
  cat.vacuumRest -= dt
  cat.plushRest -= dt
  updateFetch(world, cat, dt)
  const startX = cat.x
  const startY = cat.y
  if (cat.mode === 'idle') updateIdle(world, cat, dt)
  else if (cat.mode === 'follow') updateFollow(world, cat, dt)
  else if (cat.mode === 'play') updatePlay(world, cat, dt)
  else if (cat.mode === 'tap') updateTap(world, cat, dt)
  else updateJump(world, cat, dt)
  stepBody(cat, dt, world.blocked)
  if (landsOnVacuum(world, cat)) {
    boardVacuum(world, cat)
    return
  }
  const moved = Math.abs(cat.x - startX) + Math.abs(cat.y - startY)
  cat.stride += Math.abs(cat.x - startX)
  trackProgress(world, cat, dt, moved)
  if (world.player.onGround && isLost(world, cat)) regroup(world, cat)
}

function lounge(world: World, cat: Cat, dt: number): void {
  if (cat.perched) {
    if (world.rise && riseTime(world.rise) < TOMB.shatter) return
    cat.perched = false
    Object.assign(cat, { facing: -1, vx: -60, vy: -140, onGround: false })
    sounds.catHop()
  }
  stepBody(cat, dt, world.blocked)
  if (cat.onGround) cat.vx = 0
  if (!isRising(world) && Math.abs(world.player.x - cat.restX) > WAKE_DISTANCE) wakeFromRest(world, cat)
}

function trackProgress(world: World, cat: Cat, dt: number, moved: number): void {
  const player = world.player
  const gap = Math.abs(player.x - cat.x)
  const still = moved < STILL_SPEED * dt && cat.onGround
  if (cat.play || cat.mode === 'tap') {
    Object.assign(cat, { stuckTime: 0, apartTime: 0 })
    return
  }
  cat.stuckTime = gap > gaitOf(world).far && still ? cat.stuckTime + dt : 0
  cat.apartTime = gap > APART_WIDTH && Math.abs(player.y - cat.y) > APART_HEIGHT ? cat.apartTime + dt : 0
}

function isLost(world: World, cat: Cat): boolean {
  if (cat.y > WORLD_HEIGHT || (isLava(Math.floor(cat.x / TILE)) && cat.y > LAVA_Y - 4)) return true
  if (Math.abs(world.player.x - cat.x) > LEASH) return true
  return cat.stuckTime > STUCK_LIMIT || cat.apartTime > APART_LIMIT
}

export function bringCat(world: World): void {
  const cat = world.cat
  if (!cat) return
  const { x, y, facing } = world.player
  const heelX = x - facing * cat.heel
  const blocked = isSolid(Math.floor(heelX / TILE), Math.floor((y - 1) / TILE), world.blocked)
  Object.assign(cat, createCat({ x: blocked ? x : heelX, y }), { facing })
}

function regroup(world: World, cat: Cat): void {
  const spot = world.player.safeSpot
  burst(world, cat.x, cat.y - 4, FUR, 5, 30)
  Object.assign(cat, createCat(spot), { mode: 'leap', vy: -150, facing: world.player.facing })
  burst(world, spot.x, spot.y - 4, FUR, 5, 30)
}
