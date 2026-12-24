import { sounds } from './audio/sounds'
import { hurtPlayer } from './combat'
import { enemyPace } from './difficulty'
import { setState } from './enemies'
import type { Enemy } from './entities'
import { boxOf, overlaps, stepBody } from './physics'
import type { World } from './world'

const WAKE = { x: 100, y: 72 }
const GIVE_UP_RANGE = 260
const HOVER = { side: 38, height: 40, speed: 70, grip: 4, ceiling: 60 }
const AIM_TIME = 0.55
const DIVE = { speed: 185, time: 0.55, reach: 10, drop: 6 }
const REST_TIME = 0.9
const REST = { cooldown: 0.8, spread: 0.6 }

export function updateScraper(world: World, enemy: Enemy, dt: number): void {
  const player = world.player
  const pace = enemyPace(world.save.cycle)
  const dx = player.x - enemy.x
  const dy = player.y - 8 - enemy.y
  if (enemy.state !== 'charge' && enemy.state !== 'dormant') enemy.facing = Math.sign(dx) || enemy.facing

  switch (enemy.state) {
    case 'dormant':
      enemy.vx = 0
      enemy.vy = 0
      if (Math.abs(dx) < WAKE.x && Math.abs(dy) < WAKE.y) {
        setState(enemy, 'chase', 0, sounds.scraperWake)
        enemy.cooldown = REST.cooldown
      }
      break
    case 'chase':
      if (Math.abs(dx) > GIVE_UP_RANGE) enemy.state = 'dormant'
      else hover(enemy, dx, dy, pace, dt)
      break
    case 'windup':
      glide(enemy, 0, 0, dt)
      if (enemy.timer <= 0) dive(enemy, dx, dy)
      break
    case 'charge':
      if (!enemy.struckPlayer && overlaps(boxOf(enemy), boxOf(player))) {
        enemy.struckPlayer = true
        hurtPlayer(world, enemy.x)
      }
      if (enemy.timer <= 0 || enemy.onGround || enemy.hitWall !== 0) setState(enemy, 'recover', REST_TIME / pace)
      break
    case 'recover':
      glide(enemy, 0, 0, dt)
      if (enemy.timer <= 0) rejoin(enemy)
      break
    default:
      glide(enemy, 0, 0, dt)
      if (enemy.timer <= 0) rejoin(enemy)
  }
  stepBody(enemy, dt, world.blocked, false)
}

function glide(enemy: Enemy, vx: number, vy: number, dt: number): void {
  const grip = Math.min(1, dt * HOVER.grip)
  enemy.vx += (vx - enemy.vx) * grip
  enemy.vy += (vy - enemy.vy) * grip
}

function hover(enemy: Enemy, dx: number, dy: number, pace: number, dt: number): void {
  const speed = HOVER.speed * pace
  const wantX = dx - enemy.facing * HOVER.side
  const wantY = Math.max(HOVER.ceiling - enemy.y, dy - HOVER.height) + Math.sin(enemy.animTime * 3) * 4
  const distance = Math.max(1, Math.hypot(wantX, wantY))
  const push = Math.min(speed, distance * 3)
  glide(enemy, (wantX / distance) * push, (wantY / distance) * push, dt)
  if (enemy.cooldown <= 0 && Math.abs(dx) < HOVER.side * 1.8 && dy > DIVE.drop) setState(enemy, 'windup', AIM_TIME / pace, sounds.agentBeep)
}

function dive(enemy: Enemy, dx: number, dy: number): void {
  const distance = Math.max(1, Math.hypot(dx, dy))
  enemy.vx = (dx / distance) * DIVE.speed
  enemy.vy = (dy / distance) * DIVE.speed
  enemy.facing = Math.sign(dx) || enemy.facing
  enemy.struckPlayer = false
  setState(enemy, 'charge', Math.min(DIVE.time, (distance + DIVE.reach) / DIVE.speed), sounds.scraperDive)
}

function rejoin(enemy: Enemy): void {
  enemy.state = 'chase'
  enemy.cooldown = REST.cooldown + Math.random() * REST.spread
}
