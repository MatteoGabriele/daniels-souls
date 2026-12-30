import { sounds } from './audio/sounds'
import { startHeroScene } from './heroScene'
import { castNitro } from './nitro'
import { startHorde } from './horde'
import type { SwordDrop } from './state'
import { burst, type World } from './world'

const LAUNCH_SPEED = 320
const LAUNCH_HEIGHT = 30
const DROP_GRAVITY = 620
const DRIFT_SPEED = 70
const SPIN_SPEED = 13
const SETTLE_TIME = 0.4
const TRANSFORM_TIME = 0.9

export function launchSword(x: number, floor: number, direction: number): SwordDrop {
  return {
    x,
    y: floor - LAUNCH_HEIGHT,
    vx: direction * DRIFT_SPEED,
    vy: -LAUNCH_SPEED,
    spin: 0,
    floor,
    landed: false,
    age: 0,
  }
}

export function updateSwordDrop(world: World, dt: number): void {
  const drop = world.save.swordDrop

  if (!drop) {
    return
  }

  drop.age += dt

  if (drop.landed) {
    takeSword(world, drop)

    return
  }

  drop.vy += DROP_GRAVITY * dt
  drop.y += drop.vy * dt
  drop.x += drop.vx * dt
  drop.spin += SPIN_SPEED * dt

  if (drop.vy > 0 && drop.y >= drop.floor) {
    plant(world, drop)
  }
}

function plant(world: World, drop: SwordDrop): void {
  drop.y = drop.floor
  drop.landed = true
  drop.age = 0
  burst(world, drop.x, drop.floor - 2, '#cfd6e6', 16, 90, 300)
  world.shake = Math.max(world.shake, 5)
  sounds.swordPlant()
}

function takeSword(world: World, drop: SwordDrop): void {
  const player = world.player

  if (
    drop.age < SETTLE_TIME ||
    Math.abs(player.x - drop.x) > 12 ||
    Math.abs(player.y - drop.y) > 30
  ) {
    return
  }

  world.save.swordDrop = null
  world.save.hasSword = true
  player.facing = player.x < drop.x ? 1 : -1

  if (world.cat) {
    startHeroScene(world, world.cat, drop.floor)

    return
  }

  player.stunned = TRANSFORM_TIME
  player.brandish = TRANSFORM_TIME + 0.4
  player.vx = 0
  player.attack = null
  sounds.swordDraw()
  castNitro(world)
  startHorde(world)
}
