import { sounds } from './audio/sounds'
import { scatterDebris } from './breakables'
import type { Junk, JunkKind } from './junk'
import { burst, type World } from './world'

const DEBRIS: Record<JunkKind, string[]> = {
  monitor: ['#c8bfa4', '#8a8068', '#2a4a48', '#9ad8d0'],
  printer: ['#c4c8d0', '#6a707c', '#2a2e36'],
  bottle: ['#bfe8ff', '#5ab0e8', '#ffffff'],
}
const SHEETS = 9

const SMASH: Record<JunkKind, (world: World, junk: Junk) => void> = {
  monitor: (world, junk) => {
    burst(world, junk.x, junk.y - 6, '#ffe27a', 8, 110, 200)
    burst(world, junk.x, junk.y - 6, '#bff4ff', 6, 80, 260)
    sounds.glassBreak()
  },
  printer: (world, junk) => {
    throwSheets(world, junk)
    sounds.boxesFall()
    sounds.prTear()
  },
  bottle: (world, junk) => {
    burst(world, junk.x, junk.y - 6, '#8ad0ff', 22, 100, 320)
    sounds.waterBurst()
  },
}

export function smashJunk(world: World, junk: Junk): void {
  scatterDebris(world, junk, DEBRIS[junk.kind])
  SMASH[junk.kind](world, junk)
}

function throwSheets(world: World, junk: Junk): void {
  for (let i = 0; i < SHEETS; i++) {
    world.particles.push({
      x: junk.x + (Math.random() - 0.5) * 10, y: junk.y - 8, vx: (Math.random() - 0.5) * 70, vy: -40 - Math.random() * 60,
      life: 1.2 + Math.random(), color: i % 3 ? '#f2f0ea' : '#c8ccd4', gravity: 70, floor: 'ground', size: 3,
    })
  }
}
