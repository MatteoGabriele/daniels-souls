import { addGlow, drawRing, fillRect } from '#engine/pixel'
import { looseSoul, type Player } from '../entities'
import { chestOf, SOUL_GLOW_TIME, type SoulGuide } from '../soulGuide'
import { drawEssence } from './soul'

type Ctx = CanvasRenderingContext2D

const BLUES = ['#d8f6ff', '#8fd8ff', '#4a9cff', '#2a5ce0']
const RINGS = BLUES.slice(0, 2)
const RING_TIME = 0.7
const EMBER_COUNT = 7

export function drawSoulGuide(ctx: Ctx, guide: SoulGuide, clock: number): void {
  addGlow(ctx, 'rgba(70,140,255,.5)', guide.x, guide.y, 16, 0.6)
  drawEssence(ctx, { ...looseSoul({ x: guide.x, y: guide.y + 5 }), onGround: false, age: clock })
}

export function drawSoulGlow(ctx: Ctx, player: Player, clock: number): void {
  if (player.soulGlow <= 0) {
    return
  }

  const fade = player.soulGlow / SOUL_GLOW_TIME
  const since = SOUL_GLOW_TIME - player.soulGlow
  const { x, y } = chestOf(player)

  addGlow(ctx, 'rgba(110,180,255,.7)', x, y, 26, fade)
  ctx.globalAlpha = Math.max(0, 1 - since / RING_TIME)

  RINGS.forEach((color, i) => {
    if (since > i * 0.12) {
      drawRing(ctx, x, y, 4 + (since - i * 0.12) * 60, color)
    }
  })

  for (let i = 0; i < EMBER_COUNT; i++) {
    const rise = (clock * 0.9 + i / EMBER_COUNT) % 1

    ctx.globalAlpha = (1 - rise) * fade

    fillRect(
      ctx,
      BLUES[i % BLUES.length] ?? '#8fd8ff',
      x + Math.sin(i * 2.4 + rise * 4) * 6,
      player.y - rise * 26,
      1,
      2,
    )
  }

  ctx.globalAlpha = 1
}
