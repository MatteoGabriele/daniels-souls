import { isOrchestrator, isScraper } from './agentModels'
import { CROWD_LIMIT } from './difficulty'
import { DISGUISE_COL } from './disguise'
import { createAgent, type Enemy } from './entities'
import { agentSpawns, floorY, HQ_DOOR_COL, terminals, type AgentSpawn } from './level'
import { TILE } from './constants'
import { isPlatform } from './physics'

const BUDDY_CHANCE = 0.4
const NEAR_OFFSETS = [2, -2, 3, -3]
const FAR_OFFSETS = [4, -4, 5, -5]
const TERMINAL_MARGIN = 5
const CROWD_RADIUS = 10

export function rollAgents(disguised: boolean, cycle: number): Enemy[] {
  const placed = agentSpawns.filter((spawn) => !disguised || spawn.col !== DISGUISE_COL)

  const firstSpawns = [...placed]

  for (const spawn of firstSpawns) {
    addBuddies(placed, spawn, cycle)
  }

  return placed.map((spawn) => createAgent(spawn, cycle))
}

function addBuddies(placed: AgentSpawn[], spawn: AgentSpawn, cycle: number): void {
  if (isScraper(spawn.model)) {
    return
  }

  if (cycle === 0 && (spawn.col <= HQ_DOOR_COL || isOrchestrator(spawn.model))) {
    return
  }

  const model = isOrchestrator(spawn.model) ? 'autocompleter' : spawn.model

  if (cycle === 0 && Math.random() >= BUDDY_CHANCE) {
    return
  }

  for (const offset of buddyOffsets(cycle)) {
    const col = spawn.col + offset

    if (!fitsBuddy(placed, spawn, col) || crowdAt(placed, col) >= CROWD_LIMIT) {
      continue
    }

    placed.push({ col, row: spawn.row, model })

    return
  }
}

function buddyOffsets(cycle: number): number[] {
  const start = Math.floor(Math.random() * NEAR_OFFSETS.length)
  const near = [...NEAR_OFFSETS.slice(start), ...NEAR_OFFSETS.slice(0, start)]

  return cycle > 0 ? [...near, ...FAR_OFFSETS] : near
}

const crowdAt = (placed: AgentSpawn[], col: number) =>
  placed.filter((spawn) => Math.abs(spawn.col - col) <= CROWD_RADIUS).length

function isLevelWith(home: AgentSpawn, col: number): boolean {
  return home.row === undefined ? floorY(col) === floorY(home.col) : isPlatform(col, home.row)
}

function fitsBuddy(placed: AgentSpawn[], home: AgentSpawn, col: number): boolean {
  const step = Math.sign(col - home.col)

  for (let c = home.col + step; c !== col + step; c += step) {
    if (!isLevelWith(home, c)) {
      return false
    }
  }

  const isTaken = placed.some((spawn) => spawn.col === col)

  if (isTaken) {
    return false
  }

  return terminals.every((terminal) => Math.abs(terminal.x - col * TILE) > TERMINAL_MARGIN * TILE)
}
