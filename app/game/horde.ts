import { setMusicSection } from './audio/music'
import { sounds } from './audio/sounds'
import { TILE } from './constants'
import { createHordeAgent, type Enemy } from './entities'
import { arena } from './level'
import { showToast, type World } from './world'

export interface Horde {
  wave: number
  spawned: number
  pause: number
  spawnTimer: number
  announced: boolean
  side: number
}

interface Wave {
  count: number
  alive: number
  interval: number
}

const WAVES: Wave[] = [
  { count: 7, alive: 4, interval: 0.9 },
  { count: 10, alive: 5, interval: 0.7 },
  { count: 13, alive: 6, interval: 0.5 },
]
const TOTAL = WAVES.reduce((sum, wave) => sum + wave.count, 0)
const FIRST_PAUSE = 2.4
const WAVE_PAUSE = 2.2
const SAFE_DISTANCE = 64
const GATE_X = [(arena.left + 1.5) * TILE, (arena.right - 0.5) * TILE]

const HORDE_NAME = 'Hacktoberfest of the Bots'

const isHunter = (enemy: Enemy) => enemy.kind === 'agent' && enemy.hunting && !enemy.dead

export function startHorde(world: World, pause = FIRST_PAUSE): void {
  world.horde = { wave: 0, spawned: 0, pause, spawnTimer: 0, announced: false, side: 1 }
  world.gatesClosed = true
  world.hud.bossName = HORDE_NAME
  world.hud.bossVisible = true
}

export function updateHorde(world: World, dt: number): void {
  const horde = world.horde
  if (!horde) return
  if (horde.pause > 0) {
    horde.pause -= dt
    return
  }
  if (!horde.announced) announceWave(world, horde)
  const wave = WAVES[horde.wave]
  if (!wave) return
  const alive = world.enemies.filter(isHunter).length
  horde.spawnTimer -= dt
  if (horde.spawned < wave.count) {
    if (alive < wave.alive && horde.spawnTimer <= 0) spawnHunter(world, horde, wave)
    return
  }
  if (alive > 0) return
  horde.wave++
  horde.spawned = 0
  horde.announced = false
  horde.pause = WAVE_PAUSE
  if (horde.wave >= WAVES.length) clearHorde(world)
  else showToast(world, 'Breathe. More are coming.')
}

function announceWave(world: World, horde: Horde): void {
  horde.announced = true
  if (horde.wave === 0) setMusicSection('horde')
  sounds.agentSwarm()
  showToast(world, `${HORDE_NAME}! Wave ${horde.wave + 1} of ${WAVES.length}.`)
}

function spawnHunter(world: World, horde: Horde, wave: Wave): void {
  const player = world.player
  const near = (x: number) => Math.abs(player.x - x) < SAFE_DISTANCE
  let side = horde.side
  if (near(GATE_X[side] ?? 0)) side = 1 - side
  const x = GATE_X[side] ?? 0
  world.enemies.push(createHordeAgent(x, side === 0 ? 1 : -1))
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
  showToast(world, 'The agents fall silent. The demo room is open.')
}

export function hordeLeft(world: World): number {
  const horde = world.horde
  if (!horde) return 0
  const before = WAVES.slice(0, horde.wave).reduce((sum, wave) => sum + wave.count, 0)
  const killed = before + horde.spawned - world.enemies.filter(isHunter).length
  return Math.max(0, 1 - killed / TOTAL)
}
