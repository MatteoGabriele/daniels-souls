import { sounds } from './audio/sounds'
import type { World } from './world'

export interface Line {
  speaker: string
  text: string
}

export interface Monologue {
  lines: Line[]
  page: number
  shown: number
  wait: number
  onDone: ((world: World) => void) | null
}

const daniel = (text: string): Line => ({ speaker: 'Daniel', text })

export const FIRST_SOUL_LINES: Line[] = [
  daniel('A Soul! It belongs to an open source dev.'),
  daniel('A maintainer, burned out by bot PRs.'),
  daniel('The agents took them all.'),
  daniel("I'll save as many as I can."),
]

const START_TIME = 0.35
const CHAR_TIME = 0.045
const STOP_TIME = 0.3

const textOf = (talk: Monologue) => talk.lines[talk.page]?.text ?? ''

export function startMonologue(world: World, lines: Line[], onDone: Monologue['onDone'] = null): void {
  if (world.save.speedrun) {
    onDone?.(world)
    return
  }
  world.monologue = { lines, page: 0, shown: 0, wait: START_TIME, onDone }
  world.player.attack = null
  showPage(world)
}

export function stopMonologue(world: World): void {
  world.monologue = null
  showPage(world)
}

export function updateMonologue(world: World, dt: number): void {
  const talk = world.monologue
  if (!talk || (talk.wait -= dt) > 0) return
  const line = textOf(talk)
  if (talk.shown >= line.length) return
  typeNext(talk, line)
  showPage(world)
}

export function advanceMonologue(world: World): void {
  const talk = world.monologue
  if (!talk) return
  world.hud.dialogue.learned = true
  if (talk.shown < textOf(talk).length) talk.shown = textOf(talk).length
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
  if (talk.page < talk.lines.length) return
  world.monologue = null
  talk.onDone?.(world)
}

function showPage(world: World): void {
  const dialogue = world.hud.dialogue
  const talk = world.monologue
  dialogue.visible = talk !== null
  if (!talk) return
  dialogue.speaker = talk.lines[talk.page]?.speaker ?? ''
  dialogue.text = textOf(talk)
  dialogue.shown = talk.shown
}
