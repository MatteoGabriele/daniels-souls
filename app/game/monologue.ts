import { advanceTalk, createTalk, lineOf, typeTalk, type Talk } from '#engine/dialogue'
import { sounds } from './audio/sounds'
import type { World } from './world'

export interface Line {
  speaker: string
  text: string
}

export interface Monologue extends Talk<Line> {
  isAside: boolean
  onDone: ((world: World) => void) | null
}

export const daniel = (text: string): Line => ({ speaker: 'Daniel', text })

export const FIRST_SOUL_LINES: Line[] = [
  daniel('Oh, a Soul. It belongs to an open source dev.'),
  daniel('A bit lost, by the look of it.'),
  daniel("Come along. I'll get you home."),
]

export function startMonologue(
  world: World,
  lines: Line[],
  onDone: Monologue['onDone'] = null,
  isAside = false,
): void {
  if (world.save.speedrun) {
    onDone?.(world)

    return
  }

  world.monologue = { ...createTalk(lines), isAside, onDone }
  world.player.attack = null
  showPage(world)
}

export function stopMonologue(world: World): void {
  world.monologue = null
  showPage(world)
}

export function updateMonologue(world: World, dt: number): void {
  const talk = world.monologue

  if (!talk || !typeTalk(talk, dt)) {
    return
  }

  if (talk.shown % 2) {
    sounds.typeKey()
  }

  showPage(world)
}

export function advanceMonologue(world: World): void {
  const talk = world.monologue

  if (!talk) {
    return
  }

  world.tips.dialogue = true

  if (advanceTalk(talk)) {
    world.monologue = null
    talk.onDone?.(world)
  }

  showPage(world)
}

function showPage(world: World): void {
  const dialogue = world.hud.dialogue
  const talk = world.monologue

  dialogue.visible = talk !== null

  if (!talk) {
    return
  }

  const line = lineOf(talk)

  dialogue.speaker = line?.speaker ?? ''
  dialogue.text = line?.text ?? ''
  dialogue.shown = talk.shown
  dialogue.isAside = talk.isAside
}
