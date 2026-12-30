import {
  checkFlatAreas,
  checkFloorContact,
  checkHeight,
  checkPixelSize,
  checkSprite,
  paint,
} from '#engine/checks'
import { drawSprite, type Palette, type SpriteRows } from '#engine/pixel'
import { describe, expect, it } from 'vite-plus/test'
import { features } from './features.ts'
import { jump, KEEPER_COLORS, keeperRows, type LegPose } from './keeper.ts'
import { isRoomLit, LAMP_OFF, LAMP_ON, LAMP_ROWS, lampsOf } from './lamps.ts'
import { FLOOR, PIXELS_PER_METER } from './room.ts'
import { drawWall } from './scenery.ts'
import { SLIME_COLORS, SLIME_FRAMES, slimeOf } from './slime.ts'
import { createWorld, MAX_HEARTS, type World } from './world.ts'

function run(world: World, seconds: number): void {
  for (let time = 0; time < seconds; time += 1 / 60) {
    features.update('play', world, 1 / 60)
  }
}

const paintSprite = (rows: SpriteRows, palette: Palette) =>
  paint(30, 40, (ctx) => drawSprite(ctx, rows, palette, 5, 32 - rows.length))

describe('the game', () => {
  it('lights a lamp that the keeper touches', () => {
    const world = createWorld()
    const [lamp] = lampsOf(world)

    Object.assign(world.player, { x: lamp?.x, y: lamp?.y })
    run(world, 0.1)

    const litStates = lampsOf(world).map(({ isLit }) => isLit)

    expect(litStates).toEqual([true, false, false])
    expect(isRoomLit(world)).toBe(false)
  })

  it('hurts the keeper once when the slime touches the side', () => {
    const world = createWorld()

    world.player.x = slimeOf(world).x - 12
    run(world, 0.8)
    expect(world.player.hearts).toBe(MAX_HEARTS - 1)
  })

  it('removes the slime when the keeper lands on it', () => {
    const world = createWorld()

    Object.assign(world.player, { x: slimeOf(world).x - 4, y: FLOOR - 40, onGround: false })
    run(world, 0.5)
    expect(slimeOf(world).isSquashed).toBe(true)
    expect(world.player.hearts).toBe(MAX_HEARTS)
  })

  it('can reach the lowest platform with a jump', () => {
    const world = createWorld()

    world.player.x = 8 * 16
    jump(world)
    run(world, 1)
    expect(world.player.y).toBe(FLOOR - 32)
  })
})

describe('the art', () => {
  it.each<LegPose>(['stand', 'stride'])(
    'keeps the keeper on the floor and in scale: %s',
    (legs) => {
      const painting = paintSprite(keeperRows(legs), KEEPER_COLORS)

      expect(checkFloorContact(painting, { floor: 32 })).toEqual([])
      expect(checkHeight(painting, { meters: 1.8, pixelsPerMeter: PIXELS_PER_METER })).toEqual([])
      expect(checkPixelSize(painting)).toEqual([])
    },
  )

  it.each([
    ['keeper', keeperRows('air'), KEEPER_COLORS],
    ['slime', SLIME_FRAMES[0], SLIME_COLORS],
    ['round slime', SLIME_FRAMES[1], SLIME_COLORS],
    ['lamp', LAMP_ROWS, LAMP_ON],
    ['dark lamp', LAMP_ROWS, LAMP_OFF],
  ] as const)('has complete rows and colors: %s', (_, rows, palette) => {
    expect(checkSprite(rows, palette)).toEqual([])
  })

  it.each([
    ['slime', SLIME_FRAMES[0], SLIME_COLORS],
    ['round slime', SLIME_FRAMES[1], SLIME_COLORS],
  ] as const)('rests the whole %s on the floor', (_, rows, palette) => {
    expect(checkFloorContact(paintSprite(rows, palette), { floor: 32, isFlat: true })).toEqual([])
  })

  it('has no flat wall', () => {
    expect(
      checkFlatAreas(
        paint(96, 64, (ctx) => drawWall(ctx, 96, 64)),
        10,
      ),
    ).toEqual([])
  })
})
