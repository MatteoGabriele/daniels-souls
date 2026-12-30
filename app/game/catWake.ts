import { sounds } from './audio/sounds'
import { createCat } from './cat'
import { vent } from './level'
import { startMonologue, type Line } from './monologue'
import { isAtVent } from './vent'
import { burst, type World } from './world'
import { FUR } from './catFx'

const WAKE_DELAY = 0.7

const WAKE_LINES: Line[] = [
  { speaker: 'Daniel', text: 'Patak, is that you?' },
  { speaker: 'Patak', text: 'Mweaow.' },
  { speaker: 'Daniel', text: 'I agree.' },
]

export function updateCatWake(world: World, dt: number): void {
  const { save, player } = world

  if (!save.ventOpen || save.hasCat || player.dead || !player.onGround || !isAtVent(player)) {
    return
  }

  world.vent.openTime += dt

  if (world.vent.openTime >= WAKE_DELAY) {
    wakeCat(world)
  }
}

function wakeCat(world: World): void {
  world.save.hasCat = true

  world.cat = {
    ...createCat({ x: vent.x - 5, y: vent.y }),
    mode: 'leap',
    leapVx: -60,
    vx: -60,
    vy: -150,
    facing: -1,
  }

  sounds.catMeow()
  startMonologue(world, WAKE_LINES)
  burst(world, vent.x - 5, vent.y - 4, FUR, 6, 40)
}
