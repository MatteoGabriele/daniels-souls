import { setMusicSection } from './audio/music'
import { sounds } from './audio/sounds'
import { TILE } from './constants'
import { hordeWaves, type HordeWave } from './difficulty'
import { createHordeAgent, type Enemy } from './entities'
import { arena } from './level'
import type { World } from './world'

export interface Horde {
  waves: HordeWave[]
  wave: number
  spawned: number
  pause: number
  spawnTimer: number
  announced: boolean
  side: number
}

const FIRST_PAUSE = 1.2
const WAVE_PAUSE = 0.8
const SAFE_DISTANCE = 64
const GATE_X = [(arena.left + 1.5) * TILE, (arena.right - 0.5) * TILE]

const HORDE_NAME = 'Hacktoberfest of the Bots'

const agentCount = (waves: HordeWave[]) => waves.reduce((sum, wave) => sum + wave.count, 0)

const isHunter = (enemy: Enemy) => enemy.kind === 'agent' && enemy.hunting && !enemy.dead

export function startHorde(world: World, pause = FIRST_PAUSE): void {
  world.horde = {
    waves: hordeWaves(world.save.cycle),
    wave: 0,
    spawned: 0,
    pause,
    spawnTimer: 0,
    announced: false,
    side: 1,
  }

  world.gatesClosed = true
  world.hud.bossName = HORDE_NAME
  world.hud.bossVisible = true
}

export function updateHorde(world: World, dt: number): void {
  const horde = world.horde

  if (!horde) {
    return
  }

  if (horde.pause > 0) {
    horde.pause -= dt

    return
  }

  if (!horde.announced) {
    announceWave(world, horde)
  }

  const wave = horde.waves[horde.wave]

  if (!wave) {
    return
  }

  const alive = world.enemies.filter(isHunter).length

  horde.spawnTimer -= dt

  if (horde.spawned < wave.count) {
    if (alive < wave.alive && horde.spawnTimer <= 0) {
      spawnHunter(world, horde, wave)
    }

    return
  }

  if (alive > 0) {
    return
  }

  horde.wave++
  horde.spawned = 0
  horde.announced = false
  horde.pause = WAVE_PAUSE

  if (horde.wave >= horde.waves.length) {
    clearHorde(world)
  }
}

function announceWave(world: World, horde: Horde): void {
  horde.announced = true

  if (horde.wave === 0) {
    setMusicSection('horde')
  }

  sounds.agentSwarm()
}

function spawnHunter(world: World, horde: Horde, wave: HordeWave): void {
  const player = world.player
  const near = (x: number) => Math.abs(player.x - x) < SAFE_DISTANCE
  let side = horde.side

  if (near(GATE_X[side] ?? 0)) {
    side = 1 - side
  }

  const x = GATE_X[side] ?? 0
  const facing = side === 0 ? 1 : -1

  world.enemies.push(createHordeAgent(x, facing, world.save.cycle))
  horde.side = 1 - side
  horde.spawned++
  horde.spawnTimer = wave.interval
  sounds.agentBeep()
}

function clearHorde(world: World): void {
  world.horde = null
  world.save.hordeCleared = true
  world.gatesClosed = false
  world.hud.bossVisible = false
  setMusicSection('organ')
  sounds.shutter()
  sounds.door()
  world.player.brandish = 1.4
}

export function hordeLeft(world: World): number {
  const horde = world.horde

  if (!horde) {
    return 0
  }

  const before = agentCount(horde.waves.slice(0, horde.wave))
  const killed = before + horde.spawned - world.enemies.filter(isHunter).length

  return Math.max(0, 1 - killed / agentCount(horde.waves))
}
