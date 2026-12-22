import type { Enemy } from './entities'
import { burst, type World } from './world'

const BONE = ['#e0d8c0', '#e0d8c0', '#b8b098', '#8a7a6a']
const GORE = ['#a3161c', '#7a0f14', '#5a0a0e', '#4a3020']
const CROWN = ['#e0d8c0', '#e0d8c0', '#f2b632', '#ffe27a']

const pick = (colors: string[]) => colors[Math.floor(Math.random() * colors.length)] ?? '#e0d8c0'

export function splatter(world: World, enemy: Enemy, direction: number): void {
  const big = enemy.kind === 'boneKing'
  const scale = big ? 2 : 1
  const centerY = enemy.y - enemy.height * 0.5
  spray(world, enemy, direction, 22 * scale, big ? CROWN : BONE, 70, 2.2)
  spray(world, enemy, direction, 18 * scale, GORE, 110, 4)
  burst(world, enemy.x, centerY, '#e8e2cc', 10 * scale, 110 * scale)
  burst(world, enemy.x, centerY, '#a3161c', 8 * scale, 80 * scale, 260)
  world.shake = Math.max(world.shake, 3 * scale)
}

function spray(world: World, enemy: Enemy, direction: number, count: number, colors: string[], speed: number, life: number): void {
  for (let i = 0; i < count; i++) {
    const push = direction * (20 + Math.random() * speed * 1.4)
    world.particles.push({
      x: enemy.x + (Math.random() - 0.5) * enemy.width,
      y: enemy.y - Math.random() * enemy.height * 0.8,
      vx: push + (Math.random() - 0.5) * speed,
      vy: -40 - Math.random() * speed * 1.3,
      life: life * (0.6 + Math.random() * 0.6),
      color: pick(colors),
      gravity: 380,
      floor: 'ground',
      size: 1 + Math.floor(Math.random() * 3),
    })
  }
}
