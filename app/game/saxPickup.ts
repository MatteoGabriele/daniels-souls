import { sounds } from './audio/sounds'
import { say, showToast, type World } from './world'

export function collectSax(world: World): void {
  const drop = world.save.saxDrop
  if (!drop) return
  const player = world.player
  if (Math.abs(player.x - drop.x) > 12 || Math.abs(player.y - drop.y) > 20) return
  world.save.saxDrop = null
  world.save.hasSax = true
  say(world, 'Mine now, baby!', 1.6)
  showToast(world, 'You strap the Golden Sax to your back. It hums. Not yet.')
  sounds.saxRiff()
}
