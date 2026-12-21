import { say, type World } from './world'

const CATCHPHRASES = [
  'Wham!',
  'Jitterbug!',
  'Go-go!',
  'Faith, baby!',
  'Have faith!',
  'Freedom!',
  'Ooh, careless!',
  'Choose life!',
  "I'm your man!",
  'Too funky!',
  'Fastlove!',
  'Father Figure!',
  'Yeah, baby!',
  'Sax solo!',
  'Shake it, George!',
]

export function sayCatchphrase(world: World): void {
  const current = world.hud.bubble.visible ? world.hud.bubble.text : ''
  const options = CATCHPHRASES.filter((line) => line !== current)
  say(world, options[Math.floor(Math.random() * options.length)] ?? "I'm your man!", 1.1)
}
