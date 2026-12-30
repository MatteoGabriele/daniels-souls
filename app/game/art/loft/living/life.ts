import { noise } from '#engine/math'
import { addGlow, fillRect, mixColor } from '#engine/pixel'
import { BIOME_BLUE, drawEmblem } from '../biome'
import { emblemPower } from '../flicker'
import { drawBoardLife } from '../planBoard'
import { drawDeskChair } from './desk'
import { drawFormatter } from './formatter'
import { EMBLEM, RACK, SCREENS, TABLE } from './layout'

type Ctx = CanvasRenderingContext2D

export function drawHomeLife(ctx: Ctx, clock: number): void {
  const power = emblemPower(clock)

  drawBoardLife(ctx, clock)
  drawEmblem(ctx, EMBLEM.x, EMBLEM.y, EMBLEM.width, mixColor('#22354f', '#7ab6ff', power))

  if (power > 0) {
    addGlow(ctx, 'rgba(96,165,250,.5)', EMBLEM.x + 13, EMBLEM.y + 12, 30, 0.6 * power)
  }

  addGlow(ctx, 'rgba(255,176,96,.45)', TABLE.x + 4, TABLE.top - 6, 26, 0.75)
  drawScreens(ctx, clock)

  for (let unit = 0; unit < 5; unit++) {
    for (let i = 0; i < 3; i++) {
      const blinkRate = 2 + (unit % 3) * 2
      const blink = Math.floor(clock * blinkRate)
      const isLit = noise(blink + unit * 17 + i * 5) > 0.45

      if (isLit) {
        const lightColor = i === 2 ? '#e8a050' : '#5ad8c0'

        fillRect(ctx, lightColor, RACK.x + 4 + i * 3, RACK.top + 5 + unit * 4, 1, 1)
      }
    }
  }

  drawDeskChair(ctx)
}

function drawScreens(ctx: Ctx, clock: number): void {
  const { wide, tall, laptop } = SCREENS

  const screens = [wide, tall, laptop]

  for (const { x, y, width, height } of screens) {
    fillRect(ctx, '#0c1626', x, y, width, height)
  }

  drawFormatter(ctx, wide.x, wide.y, clock % 6)

  const approved = Math.floor(clock / 1.6) % 5

  for (let row = 0; row < 4; row++) {
    const markColor = row < approved ? '#6ae0a0' : '#e8b050'

    fillRect(ctx, markColor, tall.x + 1, tall.y + 1 + row * 3, 1, 2)
    fillRect(ctx, '#8aa4ba', tall.x + 3, tall.y + 1 + row * 3, 3, 1)
  }

  for (let row = 0; row < 3; row++) {
    fillRect(ctx, BIOME_BLUE, laptop.x + 4 - row, laptop.y + 1 + row, 1 + row * 2, 1)
  }

  addGlow(ctx, 'rgba(70,130,255,.4)', wide.x + 9, wide.y + 6, 26, 0.75)
}
