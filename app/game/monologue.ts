import { sounds } from './audio/sounds'
import type { World } from './world'

export interface Monologue {
  page: number
  shown: number
  wait: number
}

const FIRST_SOUL_LINES = [
  'A Soul! It belongs to an open source dev.',
  'A maintainer, burned out by bot PRs.',
  'The agents took them all.',
  "I'll save as many as I can.",
]

const START_TIME = 0.35
const CHAR_TIME = 0.045
const STOP_TIME = 0.3

export function startMonologue(world: World): void {
  world.monologue = { page: 0, shown: 0, wait: START_TIME }
  world.player.attack = null
  showPage(world)
}

export function updateMonologue(world: World, dt: number): void {
  const talk = world.monologue
  if (!talk || (talk.wait -= dt) > 0) return
  const line = FIRST_SOUL_LINES[talk.page] ?? ''
  if (talk.shown >= line.length) return
  typeNext(talk, line)
  showPage(world)
}

export function advanceMonologue(world: World): void {
  const talk = world.monologue
  if (!talk) return
  const line = FIRST_SOUL_LINES[talk.page] ?? ''
  if (talk.shown < line.length) talk.shown = line.length
  else nextPage(world, talk)
  showPage(world)
}

function typeNext(talk: Monologue, line: string): void {
  talk.shown++
  if (talk.shown % 2) sounds.typeKey()
  const stop = line[talk.shown - 1] === '.' && line[talk.shown] === ' '
  talk.wait = stop ? STOP_TIME : CHAR_TIME
}

function nextPage(world: World, talk: Monologue): void {
  talk.page++
  talk.shown = 0
  talk.wait = START_TIME
  if (talk.page >= FIRST_SOUL_LINES.length) world.monologue = null
}

function showPage(world: World): void {
  const dialogue = world.hud.dialogue
  const talk = world.monologue
  dialogue.visible = talk !== null
  if (!talk) return
  dialogue.speaker = 'Daniel'
  dialogue.text = FIRST_SOUL_LINES[talk.page] ?? ''
  dialogue.shown = talk.shown
}
