import { isOrchestrator } from './agentModels'
import { DISGUISE_COL } from './disguise'
import { createAgent, type Enemy } from './entities'
import { agentSpawns, floorY, HQ_DOOR_COL, terminals, type AgentSpawn } from './level'
import { TILE } from './constants'

const BUDDY_CHANCE = 0.4
const BUDDY_OFFSETS = [2, -2, 3, -3]
const TERMINAL_MARGIN = 5

export function rollAgents(disguised: boolean): Enemy[] {
  const spawns = agentSpawns.filter((spawn) => !disguised || spawn.col !== DISGUISE_COL)
  const buddies = spawns.flatMap((spawn) => (Math.random() < BUDDY_CHANCE ? buddyOf(spawn) : []))
  return [...spawns, ...buddies].map(createAgent)
}

function buddyOf(spawn: AgentSpawn): AgentSpawn[] {
  if (spawn.col <= HQ_DOOR_COL || isOrchestrator(spawn.model)) return []
  const start = Math.floor(Math.random() * BUDDY_OFFSETS.length)
  for (let i = 0; i < BUDDY_OFFSETS.length; i++) {
    const col = spawn.col + (BUDDY_OFFSETS[(start + i) % BUDDY_OFFSETS.length] ?? 0)
    if (fitsBuddy(spawn.col, col)) return [{ col, model: spawn.model }]
  }
  return []
}

function fitsBuddy(home: number, col: number): boolean {
  const step = Math.sign(col - home)
  for (let c = home + step; c !== col + step; c += step) if (floorY(c) !== floorY(home)) return false
  if (agentSpawns.some((spawn) => spawn.col === col)) return false
  return terminals.every((terminal) => Math.abs(terminal.x - col * TILE) > TERMINAL_MARGIN * TILE)
}
