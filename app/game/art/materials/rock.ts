import { noise } from '../../pixel'
import { closeTone, scaleTone } from './tone'

const STONE = { width: 14, height: 8, crack: 0.8, rim: 1.9 }
const JOINT = 0.6

interface Stone {
  id: number
  nearest: number
  second: number
  down: number
}

function stoneAt(x: number, y: number): Stone {
  const { width, height } = STONE
  const [col, row] = [Math.floor(x / width), Math.floor(y / height)]
  const found: Stone = { id: 0, nearest: Infinity, second: Infinity, down: 0 }
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const id = (col + dx) * 57 + (row + dy) * 131
      const across = ((x - (col + dx + 0.15 + noise(id) * 0.7) * width) / width) * height * 1.15
      const down = y - (row + dy + 0.15 + noise(id + 9) * 0.7) * height
      const distance = Math.hypot(across, down)
      if (distance < found.nearest) Object.assign(found, { id, second: found.nearest, nearest: distance, down })
      else if (distance < found.second) found.second = distance
    }
  }
  return found
}

export const isCrack = (x: number, y: number) => {
  const { nearest, second } = stoneAt(x, y)
  return second - nearest < STONE.crack
}

export function rockTone(x: number, y: number, color: string): string {
  const { id, nearest, second, down } = stoneAt(x, y)
  const gap = second - nearest
  if (gap < STONE.crack) return scaleTone(color, JOINT)
  const tone = closeTone(color, noise(id + 4))
  if (gap < STONE.rim && down < 0) return scaleTone(tone, 1.15)
  return down > STONE.height * 0.3 ? scaleTone(tone, 0.88) : tone
}
