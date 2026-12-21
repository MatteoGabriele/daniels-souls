import { sounds } from './audio/sounds'
import { mirrorBall } from './level'
import { say, showToast, type World } from './world'

const CONFETTI = ['#ff4a9a', '#4ad8ff', '#ffd84a', '#ffffff']

export function letIntoVip(world: World): void {
  world.save.floorLit = true
  world.vipOpenedAt = world.clock
  world.shake = 4
  sounds.floorLit()
  bouncerSay(world, "You're on the list.")
  say(world, 'Too funky!', 1.4)
  showToast(world, 'The bouncer lets you in.')
  for (let i = 0; i < 50; i++) {
    world.particles.push({
      x: mirrorBall.x + (Math.random() - 0.5) * 20, y: mirrorBall.y, vx: (Math.random() - 0.5) * 220, vy: -30 - Math.random() * 80,
      life: 2 + Math.random(), color: CONFETTI[i % CONFETTI.length] ?? '#fff', gravity: 120, floor: null, size: 1,
    })
  }
}

function bouncerSay(world: World, text: string): void {
  world.hud.bouncerBubble.text = text
  world.hud.bouncerBubble.visible = true
  world.timers.bouncerBubble = 1.6
}
