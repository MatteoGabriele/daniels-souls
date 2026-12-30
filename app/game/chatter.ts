import { isOrchestrator } from './agentModels'
import type { Enemy } from './entities'
import type { World } from './world'
import { viewport } from './viewport'

export interface Chatter {
  speaker: Enemy | null
  line: number
  timer: number
}

const LINES = [
  'AGI by Friday!',
  'Coding is SOLVED.',
  '10x? Try 10,000x!',
  'My agents have agents!',
  'This changes EVERYTHING.',
  'I shipped 40 apps today!',
  'One prompt. Whole company.',
  'We are SO back.',
  'Tests? The model just knows.',
  'It said I am a visionary!',
  'Software is dead. Again.',
  'Exponential, baby!',
]

const EARSHOT = 200
const SCREEN_MARGIN = 30
const SPEAK_TIME = 2.4
const PAUSE = { least: 1.2, spread: 1.6 }
const IDLE_STATES = new Set<Enemy['state']>(['dormant', 'return'])

export const createChatter = (): Chatter => ({
  speaker: null,
  line: Math.floor(Math.random() * LINES.length),
  timer: 0.6,
})

function isIdle({ player, cameraX }: World, enemy: Enemy): boolean {
  const screenX = enemy.x - cameraX
  const isOnScreen = screenX > SCREEN_MARGIN && screenX < viewport.width - SCREEN_MARGIN

  return (
    isOrchestrator(enemy.model) &&
    !enemy.dead &&
    IDLE_STATES.has(enemy.state) &&
    isOnScreen &&
    Math.abs(enemy.x - player.x) < EARSHOT
  )
}

export function updateChatter(world: World, dt: number): void {
  const { chatter, hud } = world

  chatter.timer -= dt

  if (chatter.speaker) {
    if (chatter.timer > 0 && isIdle(world, chatter.speaker)) {
      return
    }

    chatter.speaker = null
    chatter.timer = PAUSE.least + Math.random() * PAUSE.spread
    hud.chatterBubble.visible = false

    return
  }

  if (chatter.timer > 0 || hud.dialogue.visible) {
    return
  }

  const speaker = world.enemies
    .filter((enemy) => isIdle(world, enemy))
    .sort((a, b) => Math.abs(a.x - world.player.x) - Math.abs(b.x - world.player.x))[0]

  if (!speaker) {
    return
  }

  chatter.speaker = speaker
  chatter.timer = SPEAK_TIME
  chatter.line = (chatter.line + 1) % LINES.length
  hud.chatterBubble.text = LINES[chatter.line] ?? ''
  hud.chatterBubble.visible = true
}
