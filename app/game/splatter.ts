import { isRaw, isScraper } from './agentModels'
import type { Enemy } from './entities'
import { burst, type World } from './world'

const SUIT = ['#2a2e38', '#454b58', '#e6edf5', '#16181e']
const CODE = ['#1a8a3a', '#3aff7a', '#0e5a24', '#c8ffd8']
const OIL = ['#1a1c24', '#2a2e3a', '#14161c', '#3a3020']
const SLAG = ['#4a3436', '#6a4a44', '#2a1a1c']
const MOLTEN = ['#ff9a2a', '#ffd060', '#c8481a']
const METAL = ['#5a6474', '#a8b4c4', '#3e4652']
const SCREWS = ['#5af0ff', '#c8d4e0', '#101218']
const RAYS = ['#e07a50', '#f4a27a', '#f2b632', '#ffe27a']

const SHELL = ['#d8562a', '#983214', '#ff9a5c', '#f6b483']

const pick = (colors: string[]) => colors[Math.floor(Math.random() * colors.length)] ?? '#8a94a6'

/** Returns the colors of the outer parts and of the inner parts. */
function partsOf(enemy: Enemy): [shell: string[], core: string[]] {
  if (enemy.kind === 'boss') {
    const pieces = enemy.boss === 'crab' ? SHELL : RAYS

    return [pieces, OIL]
  }

  if (isRaw(enemy.model)) {
    return [SLAG, MOLTEN]
  }

  return isScraper(enemy.model) ? [METAL, SCREWS] : [SUIT, CODE]
}

export function splatter(world: World, enemy: Enemy, direction: number): void {
  const big = enemy.kind === 'boss'
  const [shell, core] = partsOf(enemy)
  const scale = big ? 2 : 1
  const centerY = enemy.y - enemy.height * 0.5

  spray(world, enemy, direction, 22 * scale, shell, 70, 2.2)
  spray(world, enemy, direction, 18 * scale, core, 110, 4)

  const sparkColor = big ? '#7ff0ff' : '#3aff7a'

  burst(world, enemy.x, centerY, sparkColor, 10 * scale, 110 * scale)
  burst(world, enemy.x, centerY, '#ffe27a', 8 * scale, 80 * scale, 260)
  world.shake = Math.max(world.shake, 3 * scale)
}

function spray(
  world: World,
  enemy: Enemy,
  direction: number,
  count: number,
  colors: string[],
  speed: number,
  life: number,
): void {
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
