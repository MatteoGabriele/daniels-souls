import { checkFloorContact, checkHeight, checkPixelSize, checkSprite, paint } from '#engine/checks'
import { describe, expect, it } from 'vite-plus/test'
import { DANIEL_HEAD, drawDaniel, LOOK_COLORS, type LegPose, type Look } from '../app/game/sprites'

const FLOOR = 32
const PERSON = { meters: 1.8, pixelsPerMeter: 11 }
const LOOKS: Look[] = ['stripes', 'nuxt', 'hero']

const paintDaniel = (look: Look, legs: LegPose, facing: number) => {
  const painting = paint(48, 48, (ctx) =>
    drawDaniel(ctx, {
      x: 24,
      y: FLOOR,
      facing,
      legs,
      arm: 'rest',
      look,
      palette: LOOK_COLORS[look],
    }),
  )

  return painting
}

describe('Daniel', () => {
  it.each(LOOKS)('has a color for each pixel of his head: %s', (look) => {
    expect(checkSprite(DANIEL_HEAD, LOOK_COLORS[look])).toEqual([])
  })

  it.each(
    LOOKS.flatMap((look) =>
      (['stand', 'stepA', 'stepB', 'stance'] as const).map((legs) => [look, legs] as const),
    ),
  )('stands on the floor at the height of a person: %s, %s', (look, legs) => {
    const facings = [-1, 1]

    for (const facing of facings) {
      const painting = paintDaniel(look, legs, facing)

      expect(checkFloorContact(painting, { floor: FLOOR })).toEqual([])
      expect(checkHeight(painting, PERSON)).toEqual([])
      expect(checkPixelSize(painting)).toEqual([])
    }
  })
})
