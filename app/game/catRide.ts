import { sounds } from './audio/sounds'
import { isRaw, isScraper } from './agentModels'
import { blindAgent } from './agentBlind'
import type { Cat } from './cat'
import { clawMarks } from './catFx'
import { damageEnemy } from './combat'
import type { Enemy } from './entities'
import type { World } from './world'

const RIDE_TIME = 2.4
const RIDE_CHANCE = 0.5
const FACE_DROP = 6
const PAT_RATE = 5
const LEAP_OFF = { x: 80, y: 150 }
const PARTING_DAMAGE = 1
const RIDE_REST = 1.6
const THREATS = new Set<Enemy['state']>(['windup', 'charge'])

export const canRide = (prey: Enemy) => {
  return (
    prey.kind === 'agent' &&
    !isRaw(prey.model) &&
    !isScraper(prey.model) &&
    !prey.dead &&
    (THREATS.has(prey.state) || Math.random() < RIDE_CHANCE)
  )
}

export function startRide(cat: Cat, prey: Enemy): void {
  blindAgent(prey, RIDE_TIME)
  Object.assign(cat, { mode: 'ride', mount: prey, vx: 0, vy: 0, onGround: false, crouch: 0 })
}

export const isPatting = (clock: number) => Math.floor(clock * PAT_RATE) % 2 === 1

export function updateRide(world: World, cat: Cat): void {
  const mount = cat.mount

  if (!mount || mount.dead || !world.enemies.includes(mount)) {
    leapOff(cat, -cat.facing)

    return
  }

  if (mount.blind <= 0) {
    partingScratch(world, cat, mount)

    return
  }

  cat.facing = mount.facing
  cat.x = mount.x
  cat.y = mount.y - mount.height + FACE_DROP
}

function partingScratch(world: World, cat: Cat, mount: Enemy): void {
  const away = Math.sign(mount.x - world.player.x) || mount.facing

  sounds.catScratch()
  clawMarks(world, mount, cat.facing)
  damageEnemy(world, mount, PARTING_DAMAGE, away, 60, false)
  leapOff(cat, -away)
}

function leapOff(cat: Cat, direction: number): void {
  Object.assign(cat, {
    mode: 'leap',
    then: 'follow',
    mount: null,
    crouch: 0,
    facing: direction,
    leapVx: direction * LEAP_OFF.x,
    vx: direction * LEAP_OFF.x,
    vy: -LEAP_OFF.y,
    cooldown: RIDE_REST,
  })
}
