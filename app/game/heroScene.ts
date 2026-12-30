import { duckMusic } from './audio/music'
import { sounds } from './audio/sounds'
import { createCat, type Cat } from './cat'
import { pawDust } from './catFx'
import { TILE } from './constants'
import { startHorde } from './horde'
import { arena, type Point } from './level'
import { castNitro, updateBlast } from './nitro'
import { stepBody } from './physics'
import { maxHealth, maxHotfixes } from './state'
import { burst, type World } from './world'

export const HERO = {
  lift: 0.3,
  raised: 0.9,
  charge: 1.3,
  hero: 2.9,
  aim: 3.5,
  beam: 3.8,
  battleCat: 4.8,
  salute: 5.3,
  saluted: 5.6,
  end: 6.8,
}

export const STRIKES = [HERO.charge, 1.8, 2.3]

export interface HeroScene {
  time: number
  floor: number
}

const CAT_DISTANCE = 52
const WALL_MARGIN = 80
const CAT_SPEED = 170
const ROAR_DELAY = 0.15
const MINT = '#d8ffe9'
const GREEN = '#00dc82'
const FUR = '#f2f0ea'

export function startHeroScene(world: World, cat: Cat, floor: number): void {
  const player = world.player

  world.heroScene = { time: 0, floor }
  world.gatesClosed = true
  world.hud.prompt = ''
  world.hud.cinematic = true

  Object.assign(player, {
    vx: 0,
    attack: null,
    healTime: 0,
    dashTime: 0,
    trail: [],
    stunned: 0,
    invulnerable: 0,
  })

  if (!hasRoom(player.x, player.facing)) {
    player.facing = -player.facing
  }

  callCat(world, cat, floor)
  duckMusic(HERO.hero)
}

function hasRoom(x: number, direction: number): boolean {
  const end = x + direction * WALL_MARGIN

  return end > (arena.left + 1) * TILE && end < arena.right * TILE
}

function catMark(world: World, floor: number): Point {
  return { x: world.player.x + world.player.facing * CAT_DISTANCE, y: floor }
}

function callCat(world: World, cat: Cat, floor: number): void {
  const inArena = cat.x > (arena.left + 1) * TILE && cat.x < arena.right * TILE
  const near = inArena && Math.abs(cat.y - floor) < 2
  const spot = near ? { x: cat.x, y: cat.y } : catMark(world, floor)

  if (!near) {
    burst(world, spot.x, spot.y - 4, FUR, 5, 30)
  }

  Object.assign(cat, createCat(spot), { facing: cat.facing, onGround: true })
}

export function updateHeroScene(world: World, dt: number): void {
  const scene = world.heroScene

  if (!scene) {
    return
  }

  const before = scene.time

  scene.time += dt

  const crossed = (time: number) => before < time && scene.time >= time

  stepBody(world.player, dt, world.blocked)

  if (world.cat) {
    walkCat(world, world.cat, scene, dt)
  }

  if (crossed(HERO.lift)) {
    sounds.swordDraw()
  }

  for (const strike of STRIKES) {
    if (crossed(strike)) {
      thunder(world)
    }
  }

  if (crossed(HERO.hero)) {
    becomeHero(world)
  }

  if (crossed(HERO.beam)) {
    sounds.heroBeam()
  }

  if (crossed(HERO.battleCat)) {
    becomeBattleCat(world)
  }

  if (crossed(HERO.battleCat + ROAR_DELAY)) {
    sounds.battleRoar()
  }

  if (crossed(HERO.salute)) {
    sounds.swordDraw()
  }

  updateBlast(world, dt)

  if (scene.time >= HERO.end) {
    finish(world)
  }
}

function walkCat(world: World, cat: Cat, scene: HeroScene, dt: number): void {
  const goal = catMark(world, scene.floor).x

  Object.assign(cat, {
    mode: scene.time < HERO.beam ? 'idle' : 'follow',
    activity: 'sit',
    crouch: 0,
    landTime: 0,
  })

  const gap = goal - cat.x
  const step = CAT_SPEED * dt

  if (Math.abs(gap) <= step) {
    Object.assign(cat, { x: goal, vx: 0, facing: -world.player.facing })

    return
  }

  const direction = Math.sign(gap)

  cat.facing = direction
  cat.vx = direction * CAT_SPEED
  cat.x += direction * step
  cat.stride += step
}

function thunder(world: World): void {
  sounds.thunder()
  world.shake = Math.max(world.shake, 4)
}

function becomeHero(world: World): void {
  castNitro(world)
  world.player.health = maxHealth(world.save)
  world.player.hotfixes = maxHotfixes(world.save)
  sounds.thunder()
  world.shake = 8
  burst(world, world.player.x, world.player.y - 12, MINT, 24, 130)
}

function becomeBattleCat(world: World): void {
  const cat = world.cat

  if (!cat) {
    return
  }

  sounds.thunder()
  world.shake = 7
  burst(world, cat.x, cat.y - 8, GREEN, 20, 110)
  burst(world, cat.x, cat.y - 8, FUR, 10, 70)

  const dustOffsets = [-10, 0, 10]

  for (const side of dustOffsets) {
    pawDust(world, cat.x + side, cat.y)
  }
}

function finish(world: World): void {
  world.heroScene = null
  world.save.heroForm = true
  world.hud.cinematic = false
  startHorde(world)
}
