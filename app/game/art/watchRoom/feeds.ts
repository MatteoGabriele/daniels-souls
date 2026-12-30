import { noise } from '#engine/math'
import { SCREEN } from './layout'

export type Dot = (color: string, x: number, y: number, width?: number, height?: number) => void

export interface FeedScene {
  clock: number
  danielShare: number
  isLadderDown: boolean
}

type Feed = (dot: Dot, scene: FeedScene) => void

const { width: WIDTH, height: HEIGHT } = SCREEN

const servers: Feed = (dot, { clock, isLadderDown }) => {
  dot('#071820', 0, 0, WIDTH, HEIGHT)

  const rackColumns = [0, 4, 8]

  for (const x of rackColumns) {
    dot('#16303c', x, 1, 3, 7)
  }

  for (let i = 0; i < 9; i++) {
    if (noise(i + Math.floor(clock * 4)) > 0.45) {
      dot('#7ae8ff', (i % 3) * 4 + 1, 2 + Math.floor(i / 3) * 2)
    }
  }

  dot('#e8a040', 11 - (Math.floor(clock * 1.5) % 14), 6, 1, 2)

  if (!isLadderDown) {
    return
  }

  const lightColumns = [5, 7]

  for (const x of lightColumns) {
    dot('#e8f0ff', x, 0, 1, 8)
  }

  const rungRows = [1, 3, 5, 7]

  for (const y of rungRows) {
    dot('#a8b8d0', 6, y)
  }
}

const smithy: Feed = (dot, { clock }) => {
  const strike = Math.floor(clock * 3) % 2

  dot('#2a0f0a', 0, 0, WIDTH, HEIGHT)
  dot('#e85a1a', 7, 5, 4, 2)
  dot('#ffd070', 8, 5 - (Math.floor(clock * 9) % 2), 2, 1)
  dot('#8a4a2a', 7, 7, 4, 1)
  dot('#e8b088', 3, 4)
  dot('#c0a080', 3, 5, 1, 3)
  dot('#ffe8a0', 4 + strike, 3 + strike * 2)
}

const sewer: Feed = (dot, { clock }) => {
  dot('#1c1a14', 0, 0, WIDTH, HEIGHT)

  const pipeColumns = [2, 6, 10]

  for (const x of pipeColumns) {
    dot('#3c362a', x, 1, 1, 6)
  }

  const lampColor = noise(Math.floor(clock * 7)) > 0.3 ? '#ffd070' : '#4a3a1c'

  dot(lampColor, 4, 2)
  dot('#d8a040', 8, 2)
  dot('#8a9a7a', 0, 4, 1, 3)
  dot('#5a5444', 0, 7, WIDTH, 1)
}

export const noPicture: Feed = (dot, { clock }) => {
  for (let i = 0; i < WIDTH * HEIGHT; i++) {
    const isBright = noise(i * 1.3 + Math.floor(clock * 18) * 7) > 0.5
    const staticColor = isBright ? '#8a9a94' : '#2a3432'

    dot(staticColor, i % WIDTH, Math.floor(i / WIDTH))
  }
}

const mountains: Feed = (dot, { clock }) => {
  dot('#3a2048', 0, 0, WIDTH, 4)
  dot('#8a3a3a', 0, 4, WIDTH, 1)

  for (let x = 0; x < WIDTH; x++) {
    dot('#140c1c', x, 5 - Math.round(Math.abs(Math.sin(x * 0.7)) * 2), 1, HEIGHT)
  }

  const beaconColor = clock % 1.2 < 0.6 ? '#ff5a4a' : '#5a1a1a'

  dot(beaconColor, 9, 2)
}

const office: Feed = (dot, { clock }) => {
  dot('#10141c', 0, 0, WIDTH, HEIGHT)

  const deskColumns = [1, 9]

  for (const x of deskColumns) {
    dot('#c8d8f0', x, 0, 2, 1)
    dot('#3a4250', x, 6, 3, 1)

    const isTyping = noise(x + Math.floor(clock * 2)) > 0.6
    const cursorY = isTyping ? 5 : 4

    dot('#4aff8a', x + 1, cursorY)
  }

  const chairColumns = [0, 8]

  for (const x of chairColumns) {
    dot('#6a5040', x, 3, 4, 1)
  }
}

const thisRoom: Feed = (dot, { danielShare }) => {
  const x = Math.max(0, Math.min(WIDTH - 1, Math.round(danielShare * WIDTH)))

  dot('#12201c', 0, 0, WIDTH, HEIGHT)
  dot('#5affc8', 0, 3, 2, 2)
  dot('#8a6a40', 7, 4, 3, 3)
  dot('#3a4a44', 0, 7, WIDTH, 1)
  dot('#f0d0b0', x, 5)
  dot('#e03a30', x, 6)
}

const quench: Feed = (dot, { clock }) => {
  dot('#04181c', 0, 0, WIDTH, HEIGHT)

  const tankColumns = [1, 5, 9]

  for (const x of tankColumns) {
    dot('#1a6a70', x, 1, 2, 7)
    dot('#a8fff8', x + (x % 2), 7 - (Math.floor(clock * 3 + x) % 6))
  }
}

export const FEEDS: Feed[] = [
  servers,
  smithy,
  sewer,
  noPicture,
  mountains,
  office,
  thisRoom,
  quench,
]
