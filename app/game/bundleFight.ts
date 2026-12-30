import { clamp } from '#engine/math'
import { setMusicSection } from './audio/music'
import { sounds } from './audio/sounds'
import { lengthOf, startOf } from './bundleMoves'
import { TILE } from './constants'
import { createBundleBoss, type Enemy } from './entities'
import { BOSSES } from './hud'
import { floorY, PIT, type Point } from './level'
import { createRestlessBox } from './restlessBox'
import { releaseSouls } from './soulSmoke'
import type { BundleHeap } from './state'
import { burst, type World } from './world'

export const HOME: BundleHeap = { x: ((PIT.left + PIT.right + 1) / 2) * TILE, facing: 1 }
export const PIT_FLOOR = floorY(PIT.left + 1)
export const WAKE_TIME = 1.5

const WAKE_RANGE = 104
const BOX_AHEAD = 52
const SHUTTER = { close: 0.4, open: 1.3 }
const SCRAPS = ['#e6d4b4', '#94785a', '#d0a83c', '#5c8ecc', '#ece4d2']
const PUFFS = [2, 4, 6]

const bundleOf = ({ enemies }: World): Enemy | undefined =>
  enemies.find(({ boss }) => boss === 'bundle')

export const isBundleFight = (world: World) =>
  world.enemies.some(({ boss, state }) => boss === 'bundle' && state !== 'burst')

export const heapOf = (world: World): BundleHeap | null =>
  bundleOf(world) ? null : (world.save.bundleHeap ?? HOME)

export const boxSpot = ({ x, facing }: BundleHeap): Point => ({
  x: x + facing * BOX_AHEAD,
  y: PIT_FLOOR,
})

export function wakeBundle(world: World): void {
  const { player, save, hud } = world

  if (
    save.bundleHeap ||
    bundleOf(world) ||
    player.dead ||
    Math.abs(player.x - HOME.x) > WAKE_RANGE
  ) {
    return
  }

  world.enemies.push(
    createBundleBoss({ x: HOME.x, y: PIT_FLOOR }, HOME.facing, save.cycle, WAKE_TIME),
  )

  hud.bossName = BOSSES.bundle.name
  hud.bossVisible = true
  hud.bossBubble.text = BOSSES.bundle.line
  sounds.bundleWake()
  sounds.bossArrives()
  setMusicSection('boss')
}

export function startBundleEnd(world: World, enemy: Enemy): void {
  world.save.bundleHeap = { x: enemy.x, facing: enemy.facing }
  Object.assign(enemy, { state: 'burst', health: 0, vx: 0, animTime: 0, bundle: undefined })
  sounds.bundleFalls()
}

export function updateBundleFight(world: World, dt: number): void {
  moveShutters(world, dt)

  const enemy = bundleOf(world)

  if (enemy?.state !== 'burst') {
    return
  }

  const passes = (frame: number) => {
    const at = startOf('fall', frame)

    return enemy.animTime >= at && enemy.animTime - dt < at
  }

  const isPuffing = PUFFS.some(passes)

  if (isPuffing) {
    SCRAPS.forEach((color) => burst(world, enemy.x, enemy.y - 40, color, 7, 130, 300))
  }

  if (enemy.animTime < lengthOf('fall')) {
    return
  }

  enemy.dead = true
  world.enemies = world.enemies.filter((other) => other !== enemy)
  world.restlessBox = createRestlessBox(boxSpot({ x: enemy.x, facing: enemy.facing }))
  releaseSouls(world, enemy)
}

function moveShutters(world: World, dt: number): void {
  const before = world.shutter
  const isShut = isBundleFight(world)

  const change = isShut ? dt / SHUTTER.close : -dt / SHUTTER.open

  world.shutter = clamp(before + change)

  if ((isShut && before === 0) || (!isShut && before === 1)) {
    sounds.shutter()
  }
}
