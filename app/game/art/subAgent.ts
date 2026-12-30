import { addGlow, context2d, fillRect } from '#engine/pixel'
import { FORM_TIME, type SubAgent } from '../subAgents'
import { drawAgent } from './agent'

type Ctx = CanvasRenderingContext2D

const SIZE = { width: 48, height: 36 }
const FOOT = { x: 24, y: 32 }
const AGENT_HEIGHT = 20
const ECHOES = [16, 9]
const STEP_RATE = 14

let buffer: Ctx | undefined

function hologram({ facing, time, launchAt }: SubAgent): Ctx {
  const running = time >= launchAt

  buffer ??= context2d(Object.assign(document.createElement('canvas'), SIZE))
  buffer.clearRect(0, 0, SIZE.width, SIZE.height)

  drawAgent(buffer, {
    x: FOOT.x,
    y: FOOT.y,
    facing,
    time,
    rise: 1,
    strikeT: 1,
    angry: false,
    flash: false,
    model: 'autocompleter',
    pose: running ? 'strike' : 'guard',
    stepping: running && Math.floor(time * STEP_RATE) % 2 === 1,
  })

  buffer.globalCompositeOperation = 'source-atop'
  fillRect(buffer, 'rgba(150,90,255,.42)', 0, 0, SIZE.width, SIZE.height)

  fillRect(
    buffer,
    'rgba(240,225,255,.6)',
    0,
    FOOT.y - (Math.floor(time * 26) % AGENT_HEIGHT),
    SIZE.width,
    1,
  )

  buffer.globalCompositeOperation = 'source-over'

  return buffer
}

export function drawSubAgent(ctx: Ctx, agent: SubAgent): void {
  const { x, y, facing, time, launchAt } = agent
  const formed = Math.min(1, time / FORM_TIME)
  const running = time >= launchAt
  const shown = Math.round(AGENT_HEIGHT * formed)
  const image = hologram(agent).canvas
  const left = Math.round(x) - FOOT.x
  const top = Math.round(y) - FOOT.y

  const stamp = (dx: number, alpha: number) => {
    ctx.globalAlpha = alpha

    const from = FOOT.y - shown
    const height = SIZE.height - from

    ctx.drawImage(image, 0, from, SIZE.width, height, left + dx, top + from, SIZE.width, height)
  }

  addGlow(ctx, 'rgba(160,100,255,.5)', x, y - 9, 16, formed * 0.8)

  if (running) {
    for (const [i, back] of ECHOES.entries()) {
      stamp(-facing * back, 0.2 + i * 0.15)
    }
  }

  stamp(0, 0.9)
  ctx.globalCompositeOperation = 'lighter'
  stamp(0, 0.4)
  ctx.globalCompositeOperation = 'source-over'
  ctx.globalAlpha = 1

  if (formed < 1) {
    fillRect(ctx, '#f0e4ff', x - 6, y - shown - 1, 12, 1)
  }
}
