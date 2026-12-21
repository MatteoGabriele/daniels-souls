import { say, type World } from './world'

const CATCHPHRASES = [
  "I'm your man!",
  'Careless? Me? Never!',
  'Wake me up!',
  'Freedom, baby!',
  'Too funky, darling!',
  'Fastlove, coming through!',
  'Club Tropicana, darling!',
  'One more try!',
  'Go-go, George!',
  'Last Christmas? Not today.',
  'Everything she wants!',
  'Jitterbug, baby!',
  'Father Figure, ooh!',
  'Outside? Not yet!',
  'Monkey business!',
]

export function sayCatchphrase(world: World): void {
  const current = world.hud.bubble.visible ? world.hud.bubble.text : ''
  const options = CATCHPHRASES.filter((line) => line !== current)
  say(world, options[Math.floor(Math.random() * options.length)] ?? "I'm your man!", 1.1)
}
